import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";

import { PositionStore, PositionVisibilityStore, Store } from "../../Store";
import coordinates from "../../data/positionCoordinates.json";
import { guitarSources, drumSources } from "../utils/audioSources";
import { monotonicNow } from "../utils/audioClock.mjs";
import { PracticeTimeline } from "../utils/practiceTimeline.mjs";
import { createNativeAudioTransport } from "../utils/nativeAudioTransport";
import { buildPositionSequence, getPositionNotes, practiceAudioMode } from "../utils/positionPlayback.mjs";
import { clampTempo, DEFAULT_NOTE_RATE, DEFAULT_TEMPO, millisecondsPerNote, normalizeNoteRate } from "../utils/audioSequence.mjs";

import { clampVolume, fallbackSourceVolume, hasPlaybackChanges } from "../utils/audioMix.mjs";

export const AudioPlaybackStore = createContext(null);
const DEFAULTS = { tempo: DEFAULT_TEMPO, noteRate: DEFAULT_NOTE_RATE, loop: true, notesEnabled: true, accompaniment: "off", countIn: true, startOnRoot: true, notesVolume: 1, accompanimentVolume: 1 };
const STORAGE_KEY = "audioPracticeSettings";
const withTimeout = (promise, ms) => new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error("Audio initialization timed out.")), ms);
  Promise.resolve(promise).then((value) => { clearTimeout(timeout); resolve(value); }, (error) => { clearTimeout(timeout); reject(error); });
});
const dispose = (player) => { try { player.remove(); } catch (_) {} };

export const AudioPlaybackProvider = ({ children }) => {
  const { dimensions, globalState } = useContext(Store);
  const { positionId, positionFret } = useContext(PositionStore);
  const { showPositionOverview } = useContext(PositionVisibilityStore);
  const [settings, setSettings] = useState(DEFAULTS);
  const [activeNote, setActiveNote] = useState(null);
  const [countInBeat, setCountInBeat] = useState(0);
  const [countInPending, setCountInPending] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [error, setError] = useState("");
  const readySettings = useRef(false);
  const mounted = useRef(true);
  const running = useRef(false);
  const command = useRef(0);
  const native = useRef(undefined);
  const players = useRef(new Map());
  const timers = useRef(new Set());
  const fallbackIndex = useRef(0);
  const fallbackTimer = useRef(null);
  const voices = useRef(new Map());
  const voiceRuns = useRef(new WeakMap());
  const preparationQueue = useRef(Promise.resolve());
  const previousGuitar = useRef(null);
  const notesRequested = useRef(false);
  const fallbackTimeline = useRef(new PracticeTimeline());
  const isTablet = dimensions.width >= 1000 && dimensions.height >= 550;
  const overview = !isTablet && showPositionOverview;
  const positionNotes = useMemo(() => getPositionNotes(coordinates, globalState.scale?.degrees, globalState.key?.key_offset,
    positionId, positionFret, globalState.options?.bassMode),
  [globalState.scale?.degrees, globalState.key?.key_offset, globalState.options?.bassMode, positionId, positionFret]);
  const plan = useMemo(() => buildPositionSequence(positionNotes, globalState.key?.key_offset, settings.startOnRoot),
    [positionNotes, globalState.key?.key_offset, settings.startOnRoot]);
  const config = useMemo(() => ({ ...settings, plan, ...practiceAudioMode({ ...settings, overview }) }), [settings, plan, overview]);
  const configRef = useRef(config);
  configRef.current = config;
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const [startupError, setStartupError] = useState("");
  const [preloadAttempt, setPreloadAttempt] = useState(0);

  const pauseAudio = useCallback(() => {
    if (fallbackTimer.current) clearInterval(fallbackTimer.current);
    fallbackTimer.current = null;
    timers.current.forEach(clearTimeout);
    timers.current.clear();
    native.current?.pause();
    players.current.forEach((pool) => pool.forEach((player) => { try { player.pause(); } catch (_) {} }));
    previousGuitar.current = null;
    setActiveNote(null);
    setCountInBeat(0);
    setCountInPending(false);
  }, []);
  const receiveCount = useCallback((beat) => {
    setCountInBeat(beat);
    if (beat > 0) setCountInPending(false);
  }, []);
  const pause = useCallback(() => {
    command.current += 1;
    running.current = false;
    notesRequested.current = false;
    pauseAudio();
    fallbackIndex.current = 0;
    setIsPlaying(false);
    setIsLoading(false);
  }, [pauseAudio]);
  const stop = pause;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        const legacy = saved ? {} : {
          tempo: (await AsyncStorage.getItem("audioTempo")) ?? DEFAULT_TEMPO,
          noteRate: (await AsyncStorage.getItem("audioNoteRate")) ?? DEFAULT_NOTE_RATE,
          loop: (await AsyncStorage.getItem("audioLoopEnabled")) !== "false",
        };
        const value = { ...DEFAULTS, ...legacy, ...(saved ? JSON.parse(saved) : {}) };
        // readySettings is already set if Continue abandoned this read: keep
        // the defaults and any changes made since.
        if (!cancelled && !readySettings.current) setSettings({ ...value, tempo: clampTempo(value.tempo), noteRate: normalizeNoteRate(value.noteRate),
          notesVolume: clampVolume(value.notesVolume), accompanimentVolume: clampVolume(value.accompanimentVolume),
          accompaniment: ["off", "metronome", "drums"].includes(value.accompaniment) ? value.accompaniment : "off" });
      } catch (_) {} finally {
        if (!cancelled) { readySettings.current = true; setSettingsLoaded(true); }
      }
    })();
    setAudioModeAsync({ interruptionMode: "mixWithOthers", playsInSilentMode: true, shouldPlayInBackground: false }).catch(() => {});
    const listener = AppState.addEventListener("change", (state) => { if (state !== "active") stop(); });
    return () => { cancelled = true; listener.remove(); };
  }, [stop]);
  // Startup Continue: stop waiting for a stalled settings read and use the
  // defaults, so audio can load and later changes are saved.
  const skipSettingsLoad = useCallback(() => {
    if (readySettings.current) return;
    readySettings.current = true;
    setSettingsLoaded(true);
  }, []);
  useEffect(() => {
    if (readySettings.current) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings)).catch(() => {});
  }, [settings]);

  const ensurePlayer = useCallback(async (key, source) => {
    if (!mounted.current) return;
    if (!players.current.has(key)) {
      players.current.set(key, Array.from({ length: key === "drum:hat" ? 4 : 2 }, () => createAudioPlayer(source, {
        downloadFirst: true, keepAudioSessionActive: true, updateInterval: 1000,
      })));
    }
    const pool = players.current.get(key);
    await Promise.all(pool.map(async (player) => {
      const deadline = Date.now() + 4000;
      while (!player.isLoaded) {
        if (!mounted.current) return;
        if (Date.now() > deadline) throw new Error("Audio took too long to load.");
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
      // iOS resolves seekTo only from AVPlayer's completion handler; bound it so
      // a seek that never completes surfaces the audio Retry instead of hanging.
      if (!running.current) await withTimeout(player.seekTo(0, 0, 0), 3000);
    }));
  }, []);

  const prepare = useCallback(async (next, { all = false, activate = true } = {}) => {
    if (!mounted.current) return;
    const entries = [
      ...(all ? Object.entries(guitarSources) : [...new Set(next.notesEnabled ? next.plan.notes.map((note) => note.sample) : [])]
        .map((sample) => [sample, guitarSources[sample]])).map(([sample, source]) => [`guitar:${sample}`, source]),
      ...Object.entries(drumSources).map(([key, source]) => [`drum:${key}`, source]),
    ];
    if (native.current === undefined) {
      native.current = createNativeAudioTransport({
        onNote: setActiveNote,
        onCount: receiveCount,
        onEnded: () => { running.current = false; notesRequested.current = false; fallbackIndex.current = 0; setCountInPending(false); setIsPlaying(false); },
      });
      native.current?.setVolumes(next);
    }
    if (native.current) {
      const transport = native.current;
      try {
        await withTimeout(activate ? transport.load(entries, next) : transport.preload(entries, next), 15000);
        return;
      }
      catch (_) {
        if (native.current !== transport) return;
        native.current = null;
        void transport.close().catch(() => {});
      }
    }
    await Promise.all(entries.map(([key, source]) => ensurePlayer(key, source)));
  }, [ensurePlayer, receiveCount]);

  useEffect(() => {
    if (audioReady || !settingsLoaded || !globalState.key || !globalState.scale) return;
    let cancelled = false;
    setStartupError("");
    const initial = { ...config, notesEnabled: true };
    const preparation = preparationQueue.current.catch(() => {}).then(() => prepare(initial, { all: true, activate: false }));
    preparationQueue.current = preparation;
    preparation.then(() => {
      if (!cancelled && mounted.current) setAudioReady(true);
    }).catch(() => {
      if (!cancelled && mounted.current) setStartupError("Couldn’t load the sounds. Try again.");
    });
    return () => { cancelled = true; };
  }, [audioReady, config, globalState.key, globalState.scale, prepare, preloadAttempt, settingsLoaded]);

  const retryAudioLoad = useCallback(() => {
    players.current.forEach((pool) => pool.forEach(dispose));
    players.current.clear();
    setPreloadAttempt(attempt => attempt + 1);
  }, []);

  const trigger = useCallback((key, rate = 1) => {
    const pool = players.current.get(key);
    if (!pool) return;
    const index = voices.current.get(key) ?? 0;
    const player = pool[index % pool.length];
    voices.current.set(key, index + 1);
    player.volume = fallbackSourceVolume(key, configRef.current);
    player.shouldCorrectPitch = false;
    player.setPlaybackRate(rate);
    player.play();
    const voiceRun = (voiceRuns.current.get(player) ?? 0) + 1;
    voiceRuns.current.set(player, voiceRun);
    // Rewind after its transient so the next use is ready without delaying
    // the attack with a seek. Pause cancels timers; prepare rewinds all voices.
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      if (voiceRuns.current.get(player) === voiceRun) {
        try { player.pause(); void player.seekTo(0, 0, 0).catch(() => {}); } catch (_) {}
      }
    }, key.startsWith("guitar:") ? millisecondsPerNote(configRef.current.tempo, configRef.current.noteRate) : 400);
    timers.current.add(timer);
    if (key.startsWith("guitar:")) {
      const previous = previousGuitar.current;
      if (previous && previous !== player) { previous.pause(); void previous.seekTo(0, 0, 0).catch(() => {}); }
      previousGuitar.current = player;
    }
  }, []);

  const begin = useCallback((next, count) => {
    if (native.current) {
      native.current.configure(next);
      native.current.start(count);
      return;
    }
    const timeline = fallbackTimeline.current;
    timeline.start(monotonicNow() / 1000 + 0.1, next, count, fallbackIndex.current);
    const tick = () => {
      if (!running.current) return;
      try {
        const now = monotonicNow() / 1000;
        for (const event of timeline.events(now, now + 0.000001)) {
          if (event.kind === "beat") {
            if (event.count || event.config.accompaniment === "metronome") trigger("drum:click");
            else if (event.config.accompaniment === "drums") {
              trigger("drum:hat");
              if ((event.beat - timeline.countBeats) % 4 === 0) trigger("drum:kick");
              if ((event.beat - timeline.countBeats) % 4 === 2) trigger("drum:snare");
            }
            receiveCount(event.count > 0 ? 5 - event.count : 0);
          } else if (event.kind === "note") {
            trigger(`guitar:${event.note.sample}`, event.note.playbackRate);
            setActiveNote(event.note);
            fallbackIndex.current = event.index + 1;
          } else if (event.kind === "end") return stop();
        }
      } catch (failure) { setError(failure.message || "Unable to play audio."); stop(); }
    };
    fallbackTimer.current = setInterval(tick, 16);
    tick();
  }, [receiveCount, stop, trigger]);

  const tapClick = useCallback(() => {
    if (!mounted.current || !audioReady) return;
    try {
      if (native.current) void native.current.tapClick().catch(() => {
        if (mounted.current) setError("Unable to play the tap tempo click.");
      });
      else trigger("drum:click");
    } catch (_) { setError("Unable to play the tap tempo click."); }
  }, [audioReady, trigger]);

  const start = useCallback(async (count = true, resetPosition = false) => {
    const id = ++command.current;
    const preservingClock = running.current && !count;
    if (!preservingClock) pauseAudio();
    if (resetPosition) { fallbackIndex.current = 0; if (native.current) native.current.audibleIndex = 0; }
    setError("");
    setIsLoading(true);
    try {
      const next = configRef.current;
      if (!preservingClock) setCountInPending(count && next.countIn);
      const playable = { ...next, notesEnabled: notesRequested.current && next.notesEnabled && next.plan.notes.length > 0 };
      if (!playable.notesEnabled && playable.accompaniment === "off") {
        pause(); return;
      }
      // Empty note selections can still use the selected accompaniment.
      // Serialize loads/seeks so a superseded settings update cannot rewind
      // voices after the newest command has begun playing.
      const preparation = preparationQueue.current.catch(() => {}).then(() => prepare(playable));
      preparationQueue.current = preparation;
      await preparation;
      if (!mounted.current || command.current !== id) return;
      if (next !== configRef.current) { void start(count, resetPosition); return; }
      if (preservingClock) {
        if (native.current) native.current.configure(playable, resetPosition);
        else fallbackTimeline.current.configure(playable, monotonicNow() / 1000, resetPosition);
        setIsPlaying(notesRequested.current);
        return;
      }
      if (resetPosition && native.current) native.current.audibleIndex = 0;
      running.current = true;
      setIsPlaying(notesRequested.current);
      begin(playable, count);
    } catch (failure) {
      if (mounted.current && command.current === id) { setError(failure.message || "Unable to load audio."); pause(); }
    } finally { if (mounted.current && command.current === id) setIsLoading(false); }
  }, [begin, pause, pauseAudio, prepare]);
  const play = useCallback(() => {
    if (running.current || isLoading) pause();
    else { notesRequested.current = true; void start(); }
  }, [isLoading, pause, start]);
  const lastConfig = useRef(config);
  useEffect(() => {
    const previous = lastConfig.current;
    lastConfig.current = config;
    native.current?.setVolumes(config);
    players.current.forEach((pool, key) => pool.forEach(player => {
      try { player.volume = fallbackSourceVolume(key, config); } catch (_) {}
    }));
    if (running.current && hasPlaybackChanges(previous, config)) {
      void start(false, previous.plan !== config.plan || previous.notesEnabled !== config.notesEnabled);
    }
  }, [config, start]);
  useEffect(() => {
    mounted.current = true;
    setAudioReady(false);
    setStartupError("");
    setIsPlaying(false);
    setIsLoading(false);
    return () => {
      mounted.current = false;
      command.current += 1;
      running.current = false;
      notesRequested.current = false;
      if (fallbackTimer.current) clearInterval(fallbackTimer.current);
      fallbackTimer.current = null;
      timers.current.forEach(clearTimeout);
      timers.current.clear();
      players.current.forEach((pool) => pool.forEach(dispose));
      players.current.clear();
      void native.current?.close().catch(() => {});
      native.current = undefined;
      preparationQueue.current = Promise.resolve();
    };
  }, []);

  const update = useCallback((key, value) => setSettings((previous) => ({ ...previous, [key]: value })), []);
  const setAccompaniment = useCallback((mode) => {
    setSettings(previous => previous.accompaniment === mode ? previous : { ...previous, accompaniment: mode });
  }, []);
  const value = {
    audioReady, settingsLoaded, skipSettingsLoad, startupError, retryAudioLoad,
    activeNote, countInBeat, countInPending, error, isLoading, isPlaying, popoverOpen, overview, ...settings,
    loopEnabled: settings.loop, sequenceEmpty: plan.notes.length === 0,
    canPlay: (config.notesEnabled && plan.notes.length > 0) || config.accompaniment !== "off",
    play, stop, tapClick, setPopoverOpen, openPopover: () => setPopoverOpen(true),
    setTempo: (tempo) => update("tempo", clampTempo(tempo)),
    setNoteRate: (rate) => update("noteRate", normalizeNoteRate(rate)),
    setLoopEnabled: (enabled) => update("loop", enabled),
    setNotesEnabled: (enabled) => update("notesEnabled", enabled),
    setAccompaniment,
    setNotesVolume: (volume) => update("notesVolume", clampVolume(volume)),
    setAccompanimentVolume: (volume) => update("accompanimentVolume", clampVolume(volume)),
    setCountIn: (enabled) => update("countIn", enabled),
    setStartOnRoot: (enabled) => update("startOnRoot", enabled),
  };
  return <AudioPlaybackStore.Provider value={value}>{children}</AudioPlaybackStore.Provider>;
};
