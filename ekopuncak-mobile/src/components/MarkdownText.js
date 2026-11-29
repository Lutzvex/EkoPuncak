/* ==========================================================================
   EkoPuncak Mobile — Clean Inline Markdown Renderer for EkoTutor AI
   File: ekopuncak-mobile/src/components/MarkdownText.js
   Mengubah **bold**, *italic*, dan `code` menjadi nested <Text> tanpa tanda
   bintang mentah di layar chat AI.
   ========================================================================== */
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';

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

export default function MarkdownText({ children, style, boldStyle, codeStyle, ...rest }) {
  const { textScale = 1 } = useTheme();
  const text = String(children ?? '');
  const lines = text.split('\n');
  const flat = textScale !== 1 ? StyleSheet.flatten(style) : null;
  const scaledStyle = flat && typeof flat.fontSize === 'number'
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

  return (
    <Text style={scaledStyle} {...rest}>
      {lines.map((rawLine, lineIdx) => {
        const cleanLine = rawLine
          .replace(/^#{1,4}\s+/, '')
          .replace(/^\s*[-*]\s+/, '• ');
        const tokens = parseInlineTokens(cleanLine);
        return (
          <React.Fragment key={lineIdx}>
            {tokens.map((tok, ti) => {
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
            })}
            {lineIdx < lines.length - 1 ? '\n' : ''}
          </React.Fragment>
        );
      })}
    </Text>
  );
}
