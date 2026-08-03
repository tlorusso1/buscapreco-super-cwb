import React from 'react';
import {TimelineProps, useProgress, useEased} from '../../anim/motion';
import {useTheme} from '../../theme/theme';
import {Flag} from '../flags/Flag';

export interface DataTableProps extends TimelineProps {
  columns: string[];
  rows: (string | number)[][];
  /** Optional ISO codes per row — renders a flag before the first cell. */
  countries?: (string | undefined)[];
  /** Index of a column to tint with the primary color. */
  accentColumn?: number;
}

/**
 * Editorial data table: header underline draws in, rows cascade with a
 * gentle slide, numeric cells align right in tabular figures.
 */
export const DataTable: React.FC<DataTableProps> = ({
  columns,
  rows,
  countries,
  accentColumn,
  ...timeline
}) => {
  const theme = useTheme();
  const headP = useEased({duration: 45, ...timeline});
  return (
    <div style={{fontFamily: theme.font.family, width: '100%'}}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `2fr ${columns
            .slice(1)
            .map(() => '1fr')
            .join(' ')}`,
          gap: 24,
          paddingBottom: 22,
          opacity: headP,
        }}
      >
        {columns.map((c, i) => (
          <div
            key={c}
            style={{
              fontSize: 24,
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: theme.colors.muted,
              textAlign: i === 0 ? 'left' : 'right',
            }}
          >
            {c}
          </div>
        ))}
      </div>
      <div
        style={{
          height: 2,
          background: theme.colors.stroke,
          transform: `scaleX(${headP})`,
          transformOrigin: 'left',
          marginBottom: 8,
        }}
      />
      {rows.map((row, ri) => (
        <TableRow
          key={ri}
          row={row}
          country={countries?.[ri]}
          accentColumn={accentColumn}
          timeline={{...timeline, delay: (timeline.delay ?? 0) + 12 + ri * 7}}
        />
      ))}
    </div>
  );
};

const TableRow: React.FC<{
  row: (string | number)[];
  country?: string;
  accentColumn?: number;
  timeline: TimelineProps;
}> = ({row, country, accentColumn, timeline}) => {
  const theme = useTheme();
  const p = useProgress({duration: 45, ...timeline});
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `2fr ${row
          .slice(1)
          .map(() => '1fr')
          .join(' ')}`,
        gap: 24,
        alignItems: 'center',
        padding: '26px 0',
        borderBottom: `1px solid ${theme.colors.grid}`,
        opacity: p,
        transform: `translateX(${(1 - p) * -32}px)`,
      }}
    >
      {row.map((cell, ci) => (
        <div
          key={ci}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            justifyContent: ci === 0 ? 'flex-start' : 'flex-end',
            fontSize: 30,
            fontWeight: ci === 0 ? 600 : 700,
            color:
              ci === accentColumn
                ? theme.colors.primary
                : ci === 0
                  ? theme.colors.white
                  : theme.colors.neutral,
            ...(typeof cell === 'number' || ci > 0 ? theme.font.numeric : null),
          }}
        >
          {ci === 0 && country ? (
            <Flag country={country} size={52} {...timeline} />
          ) : null}
          {typeof cell === 'number' ? cell.toLocaleString('en-US') : cell}
        </div>
      ))}
    </div>
  );
};
