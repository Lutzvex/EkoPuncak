/* ==========================================================================
   EkoPuncak Mobile — Clean Markdown + Table Renderer for EkoTutor AI
   File: ekopuncak-mobile/src/components/MarkdownText.js
   - Membersihkan seluruh LaTeX mentah (\[, \], \text{}, \frac{}{}, \times, dll)
   - Merender **bold**, *italic*, `code`, daftar bernomor & bullet rapi
   - Merender tabel Markdown (| Kolom 1 | Kolom 2 |) dalam kartu horizontal scroll
   ========================================================================== */
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { stripRawLatex } from '../utils/question-text-cleaner';

function parseInlineTokens(line) {
  const str = String(line ?? '');
  const tokens = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(str)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'plain', text: str.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({ type: 'bold', text: raw.slice(2, -2) });
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push({ type: 'code', text: raw.slice(1, -1) });
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push({ type: 'italic', text: raw.slice(1, -1) });
    } else {
      tokens.push({ type: 'plain', text: raw });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < str.length) {
    tokens.push({ type: 'plain', text: str.slice(lastIndex) });
  }
  return tokens;
}

function isTableRowLine(line) {
  const trimmed = String(line || '').trim();
  return trimmed.includes('|') && trimmed.split('|').filter((c) => c.trim().length > 0).length >= 2;
}

function isTableSeparatorLine(line) {
  const trimmed = String(line || '').trim();
  return /^\|?[\s:]*-{2,}[\s:]*(?:\|[\s:]*-{2,}[\s:]*)+\|?$/.test(trimmed);
}

function splitTableCells(line) {
  let s = String(line || '').trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split('|').map((c) => c.trim());
}

function splitMarkdownBlocks(cleanText) {
  const lines = String(cleanText || '').split('\n');
  const blocks = [];
  let textBuf = [];
  let i = 0;

  const flushText = () => {
    if (textBuf.length) {
      blocks.push({ type: 'text', lines: textBuf.slice() });
      textBuf = [];
    }
  };

  while (i < lines.length) {
    if (
      i + 1 < lines.length &&
      isTableRowLine(lines[i]) &&
      isTableSeparatorLine(lines[i + 1])
    ) {
      flushText();
      const headers = splitTableCells(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && isTableRowLine(lines[i]) && !isTableSeparatorLine(lines[i])) {
        rows.push(splitTableCells(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }
    textBuf.push(lines[i]);
    i += 1;
  }
  flushText();
  return blocks;
}

function renderInlineText(rawLine, boldStyle, codeStyle) {
  const headingMatch = rawLine.match(/^#{1,4}\s+(.+)$/);
  if (headingMatch) {
    const inner = headingMatch[1].replace(/\*\*/g, '');
    return <Text style={[{ fontWeight: '800' }, boldStyle]}>{inner}</Text>;
  }
  const cleanLine = rawLine.replace(/^\s*[-*•]\s+/, '• ');
  const tokens = parseInlineTokens(cleanLine);
  return tokens.map((tok, ti) => {
    if (tok.type === 'bold') {
      return (
        <Text key={ti} style={[{ fontWeight: '700' }, boldStyle]}>
          {tok.text}
        </Text>
      );
    }
    if (tok.type === 'italic') {
      return (
        <Text key={ti} style={{ fontStyle: 'italic' }}>
          {tok.text}
        </Text>
      );
    }
    if (tok.type === 'code') {
      return (
        <Text
          key={ti}
          style={[
            {
              fontFamily: 'monospace',
              fontWeight: '700',
              backgroundColor: 'rgba(148, 163, 184, 0.2)',
            },
            codeStyle,
          ]}
        >
          {` ${tok.text} `}
        </Text>
      );
    }
    return <Text key={ti}>{tok.text}</Text>;
  });
}

export default function MarkdownText({ children, style, boldStyle, codeStyle, ...rest }) {
  const { theme, isDark, textScale = 1 } = useTheme();
  const cleanText = stripRawLatex(String(children ?? ''));
  const blocks = splitMarkdownBlocks(cleanText);
  const flat = textScale !== 1 ? StyleSheet.flatten(style) : null;
  const scaledStyle =
    flat && typeof flat.fontSize === 'number'
      ? [
          style,
          {
            fontSize: Math.round(flat.fontSize * textScale * 10) / 10,
            ...(typeof flat.lineHeight === 'number'
              ? { lineHeight: Math.round(flat.lineHeight * textScale * 10) / 10 }
              : {}),
          },
        ]
      : style;

  const hasTable = blocks.some((b) => b.type === 'table');

  if (!hasTable) {
    const lines = cleanText.split('\n');
    return (
      <Text style={scaledStyle} {...rest}>
        {lines.map((rawLine, lineIdx) => (
          <React.Fragment key={lineIdx}>
            {renderInlineText(rawLine, boldStyle, codeStyle)}
            {lineIdx < lines.length - 1 ? '\n' : ''}
          </React.Fragment>
        ))}
      </Text>
    );
  }

  const borderCol = theme?.border || (isDark ? '#334155' : '#E2E8F0');
  const cardBg = isDark ? 'rgba(15,23,42,0.75)' : '#FFFFFF';
  const headBg = isDark ? 'rgba(148,163,184,0.16)' : '#F1F5F9';
  const altBg = isDark ? 'rgba(148,163,184,0.06)' : '#F8FAFC';
  const cellTextCol = theme?.text || (isDark ? '#F1F5F9' : '#0F172A');

  return (
    <View style={styles.blockWrap}>
      {blocks.map((blk, bi) => {
        if (blk.type === 'table') {
          const colCount = Math.max(blk.headers.length, ...blk.rows.map((r) => r.length), 2);
          const colW = colCount <= 2 ? 142 : colCount === 3 ? 116 : 104;
          return (
            <View key={`t-${bi}`} style={[styles.tblCard, { borderColor: borderCol, backgroundColor: cardBg }]}>
              <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                <View>
                  <View style={[styles.tblRow, { backgroundColor: headBg, borderBottomColor: borderCol }]}>
                    {blk.headers.map((h, hi) => (
                      <Text
                        key={hi}
                        style={[styles.tblCell, styles.tblHead, { width: colW, color: cellTextCol }]}
                      >
                        {h.replace(/\*\*/g, '')}
                      </Text>
                    ))}
                  </View>
                  {blk.rows.map((row, ri) => (
                    <View
                      key={ri}
                      style={[
                        styles.tblRow,
                        {
                          borderBottomColor: borderCol,
                          backgroundColor: ri % 2 === 1 ? altBg : 'transparent',
                        },
                      ]}
                    >
                      {blk.headers.map((_, ci) => {
                        const val = String(row[ci] ?? '').replace(/\*\*/g, '');
                        const isNum = /^(Rp|US\$|[+\-−]?\d[\d.,]*%?)$/.test(val.trim());
                        return (
                          <Text
                            key={ci}
                            style={[
                              styles.tblCell,
                              {
                                width: colW,
                                color: cellTextCol,
                                textAlign: isNum ? 'right' : 'left',
                                fontVariant: isNum ? ['tabular-nums'] : undefined,
                              },
                            ]}
                          >
                            {val}
                          </Text>
                        );
                      })}
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>
          );
        }

        const nonEmptyText = blk.lines.join('\n').trim();
        if (!nonEmptyText) return null;
        return (
          <Text key={`p-${bi}`} style={scaledStyle} {...rest}>
            {blk.lines.map((rawLine, lineIdx) => (
              <React.Fragment key={lineIdx}>
                {renderInlineText(rawLine, boldStyle, codeStyle)}
                {lineIdx < blk.lines.length - 1 ? '\n' : ''}
              </React.Fragment>
            ))}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  blockWrap: { gap: 8 },
  tblCard: {
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    marginVertical: 2,
  },
  tblRow: { flexDirection: 'row', borderBottomWidth: 1 },
  tblCell: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    fontSize: 12,
    lineHeight: 17,
  },
  tblHead: { fontWeight: '800' },
});
