import { useThemeColor } from 'heroui-native/hooks';
import { useState } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import Animated, { FadeIn } from 'react-native-reanimated';

import { texts } from '@/shared/texts/es';
import { DURATION } from '@/shared/ui/motion';
import { AppText } from '@/shared/ui/AppText';

import { scale } from '../domain/scale';
import { fillSeries, axisLabel, pointLabel } from '../domain/period';
import type { Period, SeriesPoint } from '../domain/summary';
import { PARTS, usePartColors } from './PeriodTotals';

const t = texts.dashboard;
const HEIGHT = 150;
const AXIS_WIDTH = 28;
const LABEL_WIDTH = 32;
const MAX_BAR_WIDTH = 24;
const SEGMENT_GAP = 2;

const totalOf = ({ completed, pending, canceled }: SeriesPoint) => completed + pending + canceled;

interface Props {
  series: SeriesPoint[];
  period: Period;
}

/** Bars stacked by status. Tap or drag across them to read each point. */
export function AppointmentsChart({ series, period }: Props) {
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const colors = usePartColors();
  const [line, muted] = useThemeColor(['separator', 'muted']);

  const points = fillSeries(series, period);
  const { step, sections } = scale(Math.max(...points.map(totalOf)));
  const max = step * sections;
  const slotWidth = width / points.length;
  const bar = Math.min(MAX_BAR_WIDTH, slotWidth * 0.68);

  const point = selected === null ? undefined : points[selected];
  const pointTitle = point && pointLabel(point.position, period);

  const read = ({ nativeEvent }: GestureResponderEvent) =>
    setSelected(
      Math.max(0, Math.min(points.length - 1, Math.floor(nativeEvent.locationX / slotWidth))),
    );
  const move = (steps: number) =>
    setSelected((current) =>
      Math.max(0, Math.min(points.length - 1, current === null ? 0 : current + steps)),
    );

  /** The gap between statuses comes out of the bar itself; on a very short one it would eat it. */
  const separate = (value: number) => ((value / max) * HEIGHT > SEGMENT_GAP * 2 ? SEGMENT_GAP : 0);
  const data = points.map((current) => ({
    stacks: PARTS.map(({ key }, index) => ({ value: current[key], color: colors[index] }))
      // The library fails with an empty stack: a point without appointments keeps the first part, at zero.
      .filter(({ value }, index) => value > 0 || (index === 0 && totalOf(current) === 0))
      .map((part, index) => ({
        ...part,
        marginBottom: index === 0 ? 0 : separate(part.value),
      })),
  }));

  return (
    <View className="gap-3">
      <View>
        <AppText variant="title">{pointTitle ?? t.chart[period.type]}</AppText>
        <AppText variant="detail">{point ? t.pointDetail(point) : t.chartHint}</AppText>
      </View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={t.chart[period.type]}
        accessibilityValue={{
          text: point ? `${pointTitle}: ${t.pointDetail(point)}` : t.chartHint,
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={({ nativeEvent }) =>
          move(nativeEvent.actionName === 'increment' ? 1 : -1)
        }
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width - AXIS_WIDTH)}
        style={{ minHeight: HEIGHT + 40 }}
      >
        {width > 0 && (
          // The container is already announced as a single control: the drawing is not read piece by piece.
          <Animated.View
            entering={FadeIn.duration(DURATION.slow)}
            importantForAccessibility="no-hide-descendants"
          >
            {selected !== null && (
              <View
                className="absolute rounded-lg bg-surface-tertiary"
                style={{
                  left: AXIS_WIDTH + slotWidth * selected,
                  width: slotWidth,
                  height: HEIGHT + 12,
                }}
              />
            )}
            <BarChart
              stackData={data}
              width={width}
              height={HEIGHT}
              barWidth={bar}
              spacing={slotWidth - bar}
              initialSpacing={(slotWidth - bar) / 2}
              endSpacing={0}
              maxValue={max}
              noOfSections={sections}
              stepValue={step}
              // With a maximum of one appointment the library writes "1.0".
              formatYLabel={(label) => String(Number(label))}
              yAxisLabelWidth={AXIS_WIDTH}
              yAxisThickness={0}
              xAxisColor={line}
              rulesColor={line}
              rulesType="solid"
              yAxisTextStyle={{ color: muted, fontSize: 12, fontFamily: 'Barlow_400Regular' }}
              xAxisLabelsHeight={0}
              stackBorderTopLeftRadius={Math.min(4, bar / 2)}
              stackBorderTopRightRadius={Math.min(4, bar / 2)}
              disableScroll
              disablePress
            />
            {/* Own labels: the library's are cut off when the bar is narrow. */}
            <View className="h-5" style={{ marginLeft: AXIS_WIDTH }}>
              {points.map(({ position }, index) => {
                const label = axisLabel(position, period);
                if (!label) return null;
                return (
                  <AppText
                    key={position}
                    className="absolute text-center text-xs text-muted"
                    maxFontSizeMultiplier={1.1}
                    style={{
                      left: slotWidth * (index + 0.5) - LABEL_WIDTH / 2,
                      width: LABEL_WIDTH,
                    }}
                  >
                    {label}
                  </AppText>
                );
              })}
            </View>
            <View
              className="absolute bottom-0 top-0"
              style={{ left: AXIS_WIDTH, width }}
              onStartShouldSetResponder={() => true}
              onMoveShouldSetResponder={() => true}
              onResponderGrant={read}
              onResponderMove={read}
            />
          </Animated.View>
        )}
      </View>
    </View>
  );
}
