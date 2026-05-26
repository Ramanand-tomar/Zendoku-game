import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MotiView } from 'moti';
import { useTheme } from '../../theme';
import { ThemedText } from '../ui/ThemedText';

interface Props {
  idx: number;
  value: number; // current value
  given: number; // puzzle given (0 if not given)
  solution: number;
  notes: number[];
  selected: boolean;
  highlighted: boolean; // same row/col/box as selected
  sameNumber: boolean; // matches selected value
  isError: boolean;
  size: number;
  onPress: (idx: number) => void;
}

export const Cell = React.memo(function Cell({
  idx,
  value,
  given,
  solution,
  notes,
  selected,
  highlighted,
  sameNumber,
  isError,
  size,
  onPress,
}: Props) {
  const theme = useTheme();
  const isGiven = given !== 0;

  let bg = theme.surface;
  if (isError) bg = theme.cellError;
  else if (selected) bg = theme.cellSelected;
  else if (sameNumber) bg = theme.cellHighlight;
  else if (highlighted) bg = theme.cellHighlight;

  const col = idx % 9;
  const row = Math.floor(idx / 9);
  const borderRight = col % 3 === 2 && col !== 8 ? 2 : 1;
  const borderBottom = row % 3 === 2 && row !== 8 ? 2 : 1;
  const borderRightColor = col % 3 === 2 && col !== 8 ? theme.gridLineBold : theme.gridLine;
  const borderBottomColor = row % 3 === 2 && row !== 8 ? theme.gridLineBold : theme.gridLine;

  const textColor = isGiven
    ? theme.cellGiven
    : isError
    ? '#C0392B'
    : value && value !== solution
    ? '#C0392B'
    : theme.numberInput;

  return (
    <Pressable
      onPress={() => onPress(idx)}
      style={[
        styles.cell,
        {
          width: size,
          height: size,
          backgroundColor: bg,
          borderRightWidth: borderRight,
          borderBottomWidth: borderBottom,
          borderRightColor,
          borderBottomColor,
          borderLeftWidth: col === 0 ? 2 : 0,
          borderTopWidth: row === 0 ? 2 : 0,
          borderLeftColor: theme.gridLineBold,
          borderTopColor: theme.gridLineBold,
        },
      ]}
    >
      {value !== 0 ? (
        <MotiView
          from={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 14, stiffness: 220 }}
          style={styles.center}
        >
          <ThemedText
            color={textColor}
            weight={isGiven ? '700' : '600'}
            style={{ fontSize: size * 0.55 }}
          >
            {value}
          </ThemedText>
        </MotiView>
      ) : notes.length > 0 ? (
        <View style={styles.notesGrid}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <View key={n} style={[styles.noteCell, { width: size / 3, height: size / 3 }]}>
              {notes.includes(n) ? (
                <ThemedText color={theme.textMuted} style={{ fontSize: size * 0.18 }}>
                  {n}
                </ThemedText>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  cell: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: { justifyContent: 'center', alignItems: 'center' },
  notesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    height: '100%',
  },
  noteCell: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
