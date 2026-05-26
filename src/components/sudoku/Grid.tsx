import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { Cell } from './Cell';
import { useGameStore } from '../../store/gameStore';
import { haptics } from '../../services/haptics/haptics';
import { sound } from '../../services/audio/SoundManager';
import { useShake } from '../../utils/animation/shake';

const SCREEN = Dimensions.get('window');
const GRID_PADDING = 8;
const MAX_GRID = Math.min(SCREEN.width - GRID_PADDING * 2, 420);
const CELL_SIZE = Math.floor(MAX_GRID / 9);

function sameUnit(a: number, b: number): boolean {
  const ar = Math.floor(a / 9);
  const ac = a % 9;
  const br = Math.floor(b / 9);
  const bc = b % 9;
  const sameBox =
    Math.floor(ar / 3) === Math.floor(br / 3) && Math.floor(ac / 3) === Math.floor(bc / 3);
  return ar === br || ac === bc || sameBox;
}

export function Grid() {
  const puzzle = useGameStore((s) => s.puzzle);
  const current = useGameStore((s) => s.current);
  const solution = useGameStore((s) => s.solution);
  const notes = useGameStore((s) => s.notes);
  const selected = useGameStore((s) => s.selected);
  const mistakes = useGameStore((s) => s.mistakes);
  const isPaused = useGameStore((s) => s.isPaused);
  const selectCell = useGameStore((s) => s.selectCell);

  const { style: shakeStyle, trigger: triggerShake } = useShake(7);
  const prevMistakesRef = useRef(mistakes);

  useEffect(() => {
    if (mistakes > prevMistakesRef.current) {
      triggerShake();
      haptics.error();
      void sound.play('error');
    }
    prevMistakesRef.current = mistakes;
  }, [mistakes, triggerShake]);

  const handlePress = useCallback(
    (idx: number) => {
      haptics.select();
      void sound.play('tap');
      selectCell(idx);
    },
    [selectCell],
  );

  const selectedValue = selected != null ? current[selected] : 0;

  const cells = useMemo(() => {
    const out: React.ReactElement[] = [];
    for (let i = 0; i < 81; i++) {
      const val = current[i];
      const isHighlighted = selected != null && sameUnit(selected, i);
      const isSameNumber = selectedValue !== 0 && val === selectedValue;
      const isError = val !== 0 && val !== solution[i];
      out.push(
        <Cell
          key={i}
          idx={i}
          value={isPaused ? 0 : val}
          given={puzzle[i]}
          solution={solution[i]}
          notes={isPaused ? [] : notes[i] ?? []}
          selected={selected === i}
          highlighted={isHighlighted}
          sameNumber={isSameNumber}
          isError={isError}
          size={CELL_SIZE}
          onPress={handlePress}
        />,
      );
    }
    return out;
  }, [current, puzzle, solution, notes, selected, selectedValue, isPaused, handlePress]);

  return (
    <Animated.View
      style={[styles.grid, { width: CELL_SIZE * 9, height: CELL_SIZE * 9 }, shakeStyle]}
    >
      {cells}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'center',
  },
});
