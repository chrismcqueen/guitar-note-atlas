import React, { useContext, useEffect, useRef, useState } from "react";
import { Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Svg, { Circle, Path, Rect, Text as SvgText } from "react-native-svg";

import { OverlayStore, PositionVisibilityStore, Store } from "../../Store";
import { monotonicNow } from "../utils/audioClock.mjs";
import { MAX_TEMPO, MIN_TEMPO, NOTE_RATES, tempoFromTapTimes } from "../utils/audioSequence.mjs";
import { font } from "../utils/font";
import { theme } from "../utils/theme";
import { withPressedOpacity } from "../utils/pressable";
import { useRepeatPress } from "../utils/useRepeatPress";
import { getMenuVisualCenterX } from "./Header";
import { getPracticeHeaderLayout } from "../utils/practiceLayout.mjs";
import { getAudioPopoverLayout } from "../utils/audioPopoverLayout.mjs";
import { AudioPlaybackStore } from "./AudioPlaybackProvider";
import DegreeLabel from "./Neck/DegreeLabel";
import AudioSettingsScroll from "./AudioSettingsScroll";
import VerticalStepButtons from "./VerticalStepButtons";
import VolumeSlider from "./VolumeSlider";
import { audioSettingsStyles } from "./audioSettingsStyles";
import { getTransportIndicator } from "../utils/transportIndicator.mjs";

const CONTROL_HIT_SLOP = 3;
const TAP_TEMPO_RESET_MS = 2000;
const AUDIO_BUTTON_SIZE = 44;
const AUDIO_BUTTON_GAP = 10;
const AUDIO_TARGET_PADDING = 8;
// Leave a two-point neutral lane between the neighboring touch targets.
const PLAY_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 4 };
const SETTINGS_HIT_SLOP = { top: 10, bottom: 10, left: 4, right: 8 };
export const AUDIO_CONTROL_GROUP_WIDTH = AUDIO_BUTTON_SIZE + AUDIO_BUTTON_GAP + 38;

const audioControlPlacement = (dimensions, insets) => {
  const isTablet = dimensions.width >= 1000 && dimensions.height >= 550;
  const row = getPracticeHeaderLayout(dimensions, insets, Platform.OS);
  const headerBottom = row.headerBottom;
  const top = row.centerY - AUDIO_BUTTON_SIZE / 2;
  const left = getMenuVisualCenterX(insets, isTablet) - AUDIO_CONTROL_GROUP_WIDTH / 2;
  return { headerBottom, isTablet, left, top };
};

export const AudioTrigger = () => {
  const { dimensions, navigationInsets: insets } = useContext(Store);
  const { showMenu } = useContext(OverlayStore);
  const { canPlay, countInBeat, countInPending, isLoading, isPlaying, openPopover, play, popoverOpen, error } = useContext(AudioPlaybackStore);
  const { left, top } = audioControlPlacement(dimensions, insets);

  // The settings card replaces both controls until it is dismissed.
  if (popoverOpen) return null;

  return (
    <View
      accessibilityElementsHidden={showMenu}
      importantForAccessibility={showMenu ? "no-hide-descendants" : "auto"}
      pointerEvents={showMenu ? "none" : "box-none"}
      style={[styles.triggerGroup, { left: left - AUDIO_TARGET_PADDING, top: top - AUDIO_TARGET_PADDING }]}
    >
      <Pressable
        android_disableSound
        accessibilityLabel={isPlaying ? "Stop audio" : isLoading ? "Cancel audio loading" : "Play audio"}
        accessibilityRole="button"
        accessibilityValue={countInBeat > 0 ? { text: `Count in ${countInBeat} of 4` } : undefined}
        accessibilityState={{ busy: isLoading, disabled: !canPlay && !isPlaying }}
        disabled={!canPlay && !isPlaying}
        hitSlop={PLAY_HIT_SLOP}
        onPress={play}
        style={withPressedOpacity([styles.trigger, !isPlaying && styles.triggerIdle])}
      >
        <TransportIcon count={countInBeat} pending={countInPending} loading={isLoading} playing={isPlaying} color={isPlaying ? theme.colors.white : theme.colors.blue} />
      </Pressable>
      <Pressable android_disableSound accessibilityLabel="Expand audio settings" accessibilityRole="button" hitSlop={SETTINGS_HIT_SLOP} onPress={openPopover} style={withPressedOpacity([styles.trigger, styles.triggerIdle, styles.settingsTrigger])}>
        <MixerIcon filled={false} />
        {!!error && <View style={styles.errorDot} />}
      </Pressable>
    </View>
  );
};

// Center the actual ink bounds of Basic Manual's digits at (12, 12), using
// the bundled font's metrics at size 24. Keep their natural proportions.
const COUNT_CENTERS = {
  1: { x: 12.983, y: 19.783 },
  2: { x: 12.633, y: 19.783 },
  3: { x: 12.65, y: 19.783 },
  4: { x: 12.25, y: 19.667 },
};
const TransportIcon = ({ count, pending, loading, playing, color }) => {
  const indicator = getTransportIndicator({ count, pending, loading, playing });
  return <Svg accessible={false} pointerEvents="none" width={24} height={24} viewBox="0 0 24 24">
    {indicator === "count" && <DegreeLabel label={count} fill={color} fontSize={24} {...COUNT_CENTERS[count]} />}
    {indicator === "loading" && [6, 12, 18].map(cx => <Circle key={cx} cx={cx} cy={12} r={1.5} fill={color} />)}
    {indicator === "stop" && <Rect x={5} y={5} width={14} height={14} fill={color} />}
    {indicator === "play" && <Path d="M7 4 L22 12 L7 20 Z" fill={color} />}
  </Svg>;
};

const MixerIcon = ({ filled }) => (
  <View accessible={false} style={styles.mixerIcon}>
    <View style={[styles.mixerTrack, !filled && styles.mixerTrackIdle]}><View style={[styles.mixerKnob, !filled && styles.mixerKnobIdle, { left: 3 }]} /></View>
    <View style={[styles.mixerTrack, !filled && styles.mixerTrackIdle]}><View style={[styles.mixerKnob, !filled && styles.mixerKnobIdle, { right: 3 }]} /></View>
    <View style={[styles.mixerTrack, !filled && styles.mixerTrackIdle]}><View style={[styles.mixerKnob, !filled && styles.mixerKnobIdle, { left: 8 }]} /></View>
  </View>
);

export const AudioPopover = () => {
  const { dimensions, navigationInsets: insets, safeAreaInsets, obstructions } = useContext(Store);
  const { showPositionOverview } = useContext(PositionVisibilityStore);
  const {
    accompaniment,
    countIn,
    notesEnabled,
    notesVolume,
    accompanimentVolume,
    startOnRoot,
    error,
    loopEnabled,
    noteRate,
    popoverOpen,
    setAccompaniment,
    setCountIn,
    setNotesEnabled,
    setNotesVolume,
    setAccompanimentVolume,
    setStartOnRoot,
    setLoopEnabled,
    setNoteRate,
    setPopoverOpen,
    setTempo,
    tapClick,
    tempo,
  } = useContext(AudioPlaybackStore);
  const [tempoText, setTempoText] = useState(String(tempo));
  const [settingsContentHeight, setSettingsContentHeight] = useState(null);
  const tempoTapTimes = useRef([]);
  const { headerBottom, isTablet, left: triggerLeft, top: triggerTop } = audioControlPlacement(dimensions, insets);
  const showOverviewHint = !isTablet && showPositionOverview;
  const slowerTempoPress = useRepeatPress(() => {
    if (tempo <= MIN_TEMPO) return false;
    setTempo(tempo - 1);
  }, { disabled: !popoverOpen });
  const fasterTempoPress = useRepeatPress(() => {
    if (tempo >= MAX_TEMPO) return false;
    setTempo(tempo + 1);
  }, { disabled: !popoverOpen });
  const noteRateIndex = Math.max(0, NOTE_RATES.findIndex(({ id }) => id === noteRate));
  const selectedNoteRate = NOTE_RATES[noteRateIndex];
  const canSelectLongerRate = noteRateIndex < NOTE_RATES.length - 1;
  const canSelectShorterRate = noteRateIndex > 0;
  const longerSubdivisionPress = useRepeatPress(() => {
    if (!canSelectLongerRate) return false;
    setNoteRate(NOTE_RATES[noteRateIndex + 1].id);
  }, { disabled: !popoverOpen || !canSelectLongerRate });
  const shorterSubdivisionPress = useRepeatPress(() => {
    if (!canSelectShorterRate) return false;
    setNoteRate(NOTE_RATES[noteRateIndex - 1].id);
  }, { disabled: !popoverOpen || !canSelectShorterRate });
  const tapTempo = (event) => {
    tapClick();
    // Use the native touch-down timestamp so JS/rendering delays do not become
    // part of the measured interval. Fall back to the monotonic clock for
    // accessibility activations or platforms that omit the timestamp.
    const nativeTimestamp = event?.nativeEvent?.timestamp;
    const now = Number.isFinite(nativeTimestamp) ? nativeTimestamp : monotonicNow();
    const previousTap = tempoTapTimes.current[tempoTapTimes.current.length - 1];
    if (previousTap === undefined || now - previousTap > TAP_TEMPO_RESET_MS) {
      tempoTapTimes.current = [now];
      return;
    }
    tempoTapTimes.current = [...tempoTapTimes.current, now].slice(-6);
    const tappedTempo = tempoFromTapTimes(tempoTapTimes.current);
    if (tappedTempo !== null) setTempo(tappedTempo);
  };

  useEffect(() => setTempoText(String(tempo)), [tempo]);
  if (!popoverOpen) return null;

  const cardFrame = getAudioPopoverLayout({
    dimensions, insets: safeAreaInsets, obstructions,
    left: triggerLeft - 14,
    top: Math.max(headerBottom + 6, triggerTop - 6),
    width: isTablet ? 330 : 292,
  });
  // Reserve padding (28) and the fixed header plus gap (38). Native
  // ScrollView needs a bounded height; maxHeight/flex shrink alone can leave
  // its viewport as tall as the content inside the rotated Android shell.
  const scrollHeight = Math.min(settingsContentHeight ?? 300, Math.max(0, cardFrame.maxHeight - 66));
  const commitTempo = () => {
    setTempo(tempoText);
    setTempoText(String(Math.max(MIN_TEMPO, Math.min(MAX_TEMPO, Math.round(Number(tempoText) || tempo)))));
  };

  return (
    <View
      accessibilityViewIsModal
      pointerEvents="auto"
      style={styles.popoverLayer}
    >
      <Pressable
        accessible={false}
        android_disableSound
        onPress={() => setPopoverOpen(false)}
        style={[styles.dismissLayer, { height: dimensions.height, width: dimensions.width }]}
      />
      <View style={[styles.card, cardFrame]}>
        <View style={styles.titleRow}>
          <Pressable android_disableSound accessibilityLabel="Close audio settings" accessibilityRole="button" hitSlop={6} onPress={() => setPopoverOpen(false)} style={withPressedOpacity(styles.closeButton)}>
            <Svg accessible={false} width={32} height={32} viewBox="0 0 32 32"><Path d="M10 10 L22 22 M22 10 L10 22" fill="none" stroke={theme.colors.blue} strokeWidth={2.5} /></Svg>
          </Pressable>
          <View accessible accessibilityRole="header" accessibilityLabel="Audio Settings" style={styles.title}>
            <Svg accessible={false} width="100%" height={32}>
              {/* Blackout's ink bounds at size 20 center on y=16 at this baseline. */}
              <SvgText fill={theme.colors.black} fontFamily={font("blackout")} fontSize={20} textAnchor="middle" x="50%" y={23.44}>AUDIO SETTINGS</SvgText>
            </Svg>
          </View>
          <View accessible={false} style={styles.closeButton} />
        </View>

        <AudioSettingsScroll
          height={scrollHeight}
          onContentSizeChange={(_, height) => setSettingsContentHeight(height)}
          contentContainerStyle={styles.settingsContent}
        >
        {showOverviewHint && (
          <Text style={styles.mobileHint}>
            Select a position to play notes.{"\n"}Full neck view plays accompaniment only.
          </Text>
        )}
        <View style={[styles.tempoRow, !showOverviewHint && styles.tempoWithoutHint]}>
          <View style={styles.controlLead}>
            <Text style={[audioSettingsStyles.label, styles.label]}>TEMPO</Text>
            <Pressable android_disableSound accessibilityLabel="Tap tempo" accessibilityRole="button" hitSlop={CONTROL_HIT_SLOP} onPressIn={tapTempo} style={withPressedOpacity(styles.tapTempoButton)}>
              <Text style={styles.tapTempoText}>Tap</Text>
            </Pressable>
          </View>
          <View style={styles.controlCluster}>
            <VerticalStepButtons color={theme.colors.blue} upLabel="Increase tempo" downLabel="Decrease tempo" upHandlers={fasterTempoPress} downHandlers={slowerTempoPress} upDisabled={tempo >= MAX_TEMPO} downDisabled={tempo <= MIN_TEMPO} />
            <View style={styles.tempoValue}>
              <TextInput
                accessibilityLabel="Tempo in beats per minute"
                keyboardType="number-pad"
                hitSlop={{ top: 10, bottom: 10, left: 3, right: 3 }}
                maxLength={3}
                onBlur={commitTempo}
                onChangeText={setTempoText}
                onSubmitEditing={commitTempo}
                selectTextOnFocus
                style={styles.tempoInput}
                value={tempoText}
              />
              <Text style={styles.bpm}>BPM</Text>
            </View>
          </View>
        </View>

        <Text style={[audioSettingsStyles.label, audioSettingsStyles.sectionLabel, styles.sectionLabel]}>NOTES</Text>
        <View style={[styles.toggleRow, styles.sectionRow]}>
          <Toggle accessibilityLabel="Notes" label="Notes" onPress={() => setNotesEnabled(!notesEnabled)} selected={notesEnabled} />
          <Toggle accessibilityLabel="Loop" icon={require("../../assets/audio/icons/loop.png")} onPress={() => setLoopEnabled(!loopEnabled)} selected={loopEnabled} />
          <Toggle accessibilityLabel="Four-click count-in" label="Count in" onPress={() => setCountIn(!countIn)} selected={countIn} />
        </View>
        <View style={styles.toggleRow}>
          <Toggle accessibilityLabel="Start at lowest root" label="Root start" selected={startOnRoot} onPress={() => setStartOnRoot(true)} />
          <Toggle accessibilityLabel="Start at lowest note" label="Lowest note" selected={!startOnRoot} onPress={() => setStartOnRoot(false)} />
        </View>
        <View style={styles.noteRateRow}>
          <Text style={[audioSettingsStyles.label, styles.label]}>SUBDIVISION</Text>
          <View style={styles.controlCluster}>
            <VerticalStepButtons color={theme.colors.blue} upLabel="Select shorter subdivision" downLabel="Select longer subdivision" upHandlers={shorterSubdivisionPress} downHandlers={longerSubdivisionPress} upDisabled={!canSelectShorterRate} downDisabled={!canSelectLongerRate} />
            <View accessible accessibilityLabel={`Subdivision: ${selectedNoteRate.name}`} style={styles.rateValue}>
              <Svg accessible={false} pointerEvents="none" width={74} height={18} viewBox="0 0 74 18">
                {/* Fixed character lanes: adding a dot, triplet or second denominator digit never recenters the fraction. */}
                {[...selectedNoteRate.label].map((character, index) => <SvgText key={index} fill={theme.colors.black} fontFamily={font("proletarsk")} fontSize={15} x={24 + index * 8} y={14}>{character}</SvgText>)}
              </Svg>
              <Svg accessible={false} pointerEvents="none" width={30} height={24} viewBox="0 0 30 24">
                {/* Fixed note origin/baseline: flags, dots and triplets never recenter the note. */}
                <SvgText fill={theme.colors.black} fontFamily={font("opus")} fontSize={16} x={12} y={21}>{selectedNoteRate.notation[0]}</SvgText>
                {selectedNoteRate.notation.endsWith(".") && <SvgText fill={theme.colors.black} fontFamily={font("opus")} fontSize={16} x={24} y={21}>.</SvgText>}
                {selectedNoteRate.triplet && <SvgText fill={theme.colors.black} fontFamily={font("opus")} fontSize={8} textAnchor="middle" x={27} y={9}>3</SvgText>}
              </Svg>
            </View>
          </View>
        </View>

        <VolumeSlider label="VOLUME" name="Notes" value={notesVolume} onChange={setNotesVolume} />
        <Text style={[audioSettingsStyles.label, audioSettingsStyles.sectionLabel, styles.sectionLabel]}>ACCOMPANIMENT</Text>
        <View style={[styles.toggleRow, styles.sectionRow]}>
          {[['off', 'Off'], ['metronome', 'Click'], ['drums', 'Drums']].map(([mode, label]) => (
            <Toggle key={mode} accessibilityLabel={`Accompaniment ${label}`} label={label} selected={accompaniment === mode} onPress={() => setAccompaniment(mode)} />
          ))}
        </View>
        <VolumeSlider label="VOLUME" name="Accompaniment" value={accompanimentVolume} onChange={setAccompanimentVolume} />
        {!!error && <Text style={styles.error}>{error}</Text>}
        </AudioSettingsScroll>
      </View>
    </View>
  );
};

const Toggle = ({ accessibilityLabel, icon, label, onPress, selected }) => (
  <Pressable android_disableSound accessibilityLabel={accessibilityLabel} accessibilityRole="button" accessibilityState={{ selected }} hitSlop={CONTROL_HIT_SLOP} onPress={onPress} style={withPressedOpacity([styles.toggle, selected && styles.toggleSelected])}>
    {icon ? <Image source={icon} style={[styles.toggleIcon, selected && styles.toggleIconSelected]} /> : <Text style={[styles.toggleLabel, selected && { color: theme.colors.white }]}>{label}</Text>}
  </Pressable>
);

const styles = StyleSheet.create({
  bpm: { color: theme.colors.grey, fontFamily: font("proletarsk"), fontSize: 13, height: 24, lineHeight: 24, includeFontPadding: false, marginLeft: 2 },
  card: {
    backgroundColor: theme.colors.white,
    borderRadius: 10,
    elevation: 12,
    padding: 14,
    position: "absolute",
    shadowColor: "#000",
    shadowOffset: { height: 4, width: 0 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    zIndex: 1,
  },
  closeButton: { alignItems: "center", height: 32, justifyContent: "center", width: 32 },
  controlCluster: { alignItems: "center", flexDirection: "row", gap: 4, justifyContent: "flex-end", width: 136 },
  controlLead: { alignItems: "center", flex: 1, flexDirection: "row", paddingVertical: 3, marginVertical: -3 },
  dismissLayer: { backgroundColor: theme.colors.overlay, left: 0, position: "absolute", top: 0, zIndex: 0 },
  error: { color: "#A12622", fontSize: 12, marginTop: 8, textAlign: "center" },
  label: { flex: 1, height: 24 },
  mobileHint: { color: theme.colors.grey, fontFamily: font("proletarsk"), fontSize: 12, lineHeight: 16, textAlign: "center" },
  sectionLabel: { marginTop: 12 },
  sectionRow: { marginTop: 3 },
  mixerIcon: { gap: 5, width: 24 },
  mixerKnob: { backgroundColor: theme.colors.white, borderRadius: 3, height: 6, position: "absolute", top: -2, width: 6 },
  mixerKnobIdle: { backgroundColor: theme.colors.blue },
  mixerTrack: { backgroundColor: theme.colors.white, height: 2, position: "relative", width: 24 },
  mixerTrackIdle: { backgroundColor: theme.colors.blue },
  noteRateRow: { alignItems: "center", flexDirection: "row", marginTop: 10 },
  popoverLayer: { ...StyleSheet.absoluteFillObject, backgroundColor: "transparent", zIndex: 4500 },
  rateValue: { alignItems: "center", height: 42, width: 74 },
  settingsContent: { paddingBottom: 8 },
  tapTempoButton: { alignItems: "center", borderColor: theme.colors.blue, borderRadius: 4, borderWidth: 1.5, height: 38, justifyContent: "center", marginRight: 6, width: 42 },
  tapTempoText: { color: theme.colors.blue, fontFamily: font("proletarsk"), fontSize: 13, lineHeight: 24, includeFontPadding: false },
  tempoInput: { color: theme.colors.black, fontFamily: font("proletarsk"), fontSize: 19, height: 24, lineHeight: 24, includeFontPadding: false, padding: 0, textAlign: "right", width: 30 },
  tempoWithoutHint: { marginTop: 0 },
  tempoRow: { alignItems: "center", flexDirection: "row", marginTop: 12 },
  tempoValue: { alignItems: "center", flexDirection: "row", justifyContent: "center", width: 74, paddingVertical: 10, marginVertical: -10 },
  title: { flex: 1, height: 32 },
  // Expand parent hit bounds without moving header ink or the scroll viewport.
  titleRow: { alignItems: "center", backgroundColor: theme.colors.white, flexDirection: "row", flexShrink: 0, height: 44, marginTop: -6, marginBottom: 0, zIndex: 1 },
  toggle: { alignItems: "center", borderColor: theme.colors.lightBlue, borderRadius: 5, borderWidth: 1.5, flex: 1, justifyContent: "center", minHeight: 38 },
  toggleIcon: { height: 27, resizeMode: "contain", tintColor: theme.colors.blue, width: 41 },
  toggleIconSelected: { tintColor: theme.colors.white },
  toggleRow: { flexDirection: "row", gap: 8, marginTop: 9, marginBottom: -3, paddingVertical: 3 },
  toggleSelected: { backgroundColor: theme.colors.blue, borderColor: theme.colors.blue },
  // Native hitSlop stops at parent bounds. Padding makes the invisible margin
  // hittable; the equal anchor offset preserves both visible button positions.
  triggerGroup: { position: "absolute", alignItems: "center", flexDirection: "row", gap: AUDIO_BUTTON_GAP, padding: AUDIO_TARGET_PADDING, zIndex: 300 },
  settingsTrigger: { height: 40, width: 38, borderRadius: 8 },
  errorDot: { position: "absolute", right: 0, top: 0, width: 8, height: 8, borderRadius: 4, backgroundColor: "#A12622" },
  toggleLabel: { fontSize: 14, color: theme.colors.blue, fontFamily: font("proletarsk") },
  trigger: {
    alignItems: "center",
    backgroundColor: theme.colors.blue,
    borderColor: theme.colors.blue,
    borderWidth: 2,
    borderRadius: AUDIO_BUTTON_SIZE / 2,
    height: AUDIO_BUTTON_SIZE,
    justifyContent: "center",
    width: AUDIO_BUTTON_SIZE,
    zIndex: 300,
  },
  triggerIdle: {
    backgroundColor: theme.colors.white,
  },
});
