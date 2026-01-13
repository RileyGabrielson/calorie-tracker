// Utility to convert React Native StyleSheet-like objects to CSS-in-JS
export const createStyles = <T extends Record<string, React.CSSProperties>>(styles: T): T => {
  return styles;
};
