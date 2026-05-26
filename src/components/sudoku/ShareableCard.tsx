import React, { forwardRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Board } from '../../services/sudoku';
import { Palette } from '../../theme/palettes';
import { ThemedText } from '../ui/ThemedText';

interface Props {
  board: Board;
  difficulty: string;
  elapsedMs: number;
  mistakes: number;
  hintsUsed: number;
  palette: Palette;
}

function fmt(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

// Compact off-screen card we screenshot to share. Fixed size for predictable output.
const CARD_W = 480;
const CELL = 40;

export const ShareableCard = forwardRef<View, Props>(function ShareableCard(
  { board, difficulty, elapsedMs, mistakes, hintsUsed, palette },
  ref,
) {
  const perfect = mistakes === 0 && hintsUsed === 0;
  return (
    <View
      ref={ref}
      collapsable={false}
      style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.accent }]}
    >
      <View style={styles.header}>
        <ThemedText weight="800" color={palette.accent} style={{ fontSize: 24 }}>
          ZenDoku
        </ThemedText>
        <ThemedText color={palette.textMuted} style={{ fontSize: 12, textTransform: 'uppercase' }}>
          {difficulty}
        </ThemedText>
      </View>

      <View style={[styles.grid, { borderColor: palette.gridLineBold }]}>
        {Array.from({ length: 81 }, (_, i) => {
          const r = Math.floor(i / 9);
          const c = i % 9;
          return (
            <View
              key={i}
              style={{
                width: CELL,
                height: CELL,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: palette.surface,
                borderRightWidth: c === 8 ? 0 : c % 3 === 2 ? 2 : 1,
                borderBottomWidth: r === 8 ? 0 : r % 3 === 2 ? 2 : 1,
                borderRightColor: c % 3 === 2 ? palette.gridLineBold : palette.gridLine,
                borderBottomColor: r % 3 === 2 ? palette.gridLineBold : palette.gridLine,
              }}
            >
              <ThemedText
                weight="700"
                color={palette.cellGiven}
                style={{ fontSize: 22 }}
              >
                {board[i] || ''}
              </ThemedText>
            </View>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Stat label="Time" value={fmt(elapsedMs)} palette={palette} />
        <Stat label="Mistakes" value={String(mistakes)} palette={palette} />
        <Stat label="Hints" value={String(hintsUsed)} palette={palette} />
        {perfect && (
          <Stat label="Flawless" value="✨" palette={palette} />
        )}
      </View>
    </View>
  );
});

function Stat({ label, value, palette }: { label: string; value: string; palette: Palette }) {
  return (
    <View style={styles.stat}>
      <ThemedText color={palette.textMuted} style={{ fontSize: 11, textTransform: 'uppercase' }}>
        {label}
      </ThemedText>
      <ThemedText weight="800" color={palette.text} style={{ fontSize: 18, marginTop: 2 }}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_W,
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  grid: {
    width: CELL * 9,
    height: CELL * 9,
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 2,
    alignSelf: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  stat: { alignItems: 'center' },
});
