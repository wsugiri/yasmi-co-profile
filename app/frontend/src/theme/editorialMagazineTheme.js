import { createTheme } from '@mantine/core';

/**
 * Editorial Magazine Theme for Majalah MODEL Indonesia (YAPMI)
 * Primary Sky Blue (#0B6FE0) + Acid Lime Accent (#D8F75A) + Deep Ink (#0E0E10)
 */
export const editorialMagazineTheme = createTheme({
  primaryColor: 'sky',
  defaultRadius: 'md',
  fontFamily: '"Inter Tight", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  fontFamilyMonospace: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  headings: {
    fontFamily: '"Inter Tight", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontWeight: '500',
  },
  colors: {
    sky: [
      '#eaf4ff',
      '#cfe6ff',
      '#9fd0ff',
      '#7cc0ff',
      '#4fa4f7',
      '#2c8ff0',
      '#0b6fe0',
      '#0757c4',
      '#06469e',
      '#043173',
    ],
    acidLime: [
      '#fbffe6',
      '#f4ffbf',
      '#ebff94',
      '#e2fc73',
      '#d8f75a',
      '#c6ea3c',
      '#b2d624',
      '#8fb014',
      '#6c8709',
      '#4c6003',
    ],
    ink: [
      '#f1f1f2',
      '#e6e6e8',
      '#cfd1d6',
      '#9a9da3',
      '#6b6f76',
      '#44474e',
      '#2a2b30',
      '#1b1c1f',
      '#0e0e10',
      '#070709',
    ],
  },
  components: {
    Button: {
      defaultProps: {
        radius: 12,
      },
    },
    Modal: {
      defaultProps: {
        radius: 24,
        overlayProps: {
          backgroundOpacity: 0.56,
          blur: 6,
        },
      },
    },
  },
});
