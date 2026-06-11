/* ============================================================
   SUMA — Line icons (rounded, 1.6 stroke). React components.
   Usage: <Icon name="home" size={24} />
   ============================================================ */
const SUMA_ICON_PATHS = {
  home: '<path d="M3 10.2 12 3l9 7.2"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/>',
  gift: '<rect x="3.5" y="8.5" width="17" height="5" rx="1.2"/><path d="M5 13.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6.5"/><path d="M12 8.5V21"/><path d="M12 8.5C12 8.5 10.5 3.5 8 4.2 6.2 4.7 7 8.5 12 8.5Z"/><path d="M12 8.5C12 8.5 13.5 3.5 16 4.2 17.8 4.7 17 8.5 12 8.5Z"/>',
  qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.2"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.2"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.2"/><path d="M14 14h2.5v2.5M20.5 14v2.5M14 20.5h2.5M20.5 18.5v2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  bell: '<path d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 5 2 6.5 2 6.5H4.5s2-1.5 2-6.5Z"/><path d="M10 19.5a2 2 0 0 0 4 0"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.8-4.3 4.1 1 5.8L12 16.9 6.8 19.5l1-5.8L3.5 9.6l5.9-.8Z"/>',
  chevronRight: '<path d="M9 5l7 7-7 7"/>',
  chevronLeft: '<path d="M15 5l-7 7 7 7"/>',
  arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  checkCircle: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.2l2.5 2.5 4.5-4.8"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M4 12h16"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="17" cy="6" r="2.5"/><circle cx="17" cy="18" r="2.5"/><path d="M8.2 10.8 14.8 7.2M8.2 13.2l6.6 3.6"/>',
  coffee: '<path d="M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z"/><path d="M17 9h2.5a2 2 0 0 1 0 4H17"/><path d="M7 3.5c0 1-.8 1.2-.8 2.2M11 3.5c0 1-.8 1.2-.8 2.2"/>',
  sparkle: '<path d="M12 3l1.6 4.8L18.5 9l-4.9 1.2L12 15l-1.6-4.8L5.5 9l4.9-1.2Z"/><path d="M18.5 14.5l.7 2 .8.7-.8.6-.7 2-.7-2-.8-.6.8-.7Z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M5 5l1.8 1.8M17.2 17.2 19 19M3 12h2.5M18.5 12H21M5 19l1.8-1.8M17.2 6.8 19 5"/>',
  logout: '<path d="M14 7V5a1.5 1.5 0 0 0-1.5-1.5h-7A1.5 1.5 0 0 0 4 5v14a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 14 19v-2"/><path d="M9.5 12H21M18 9l3 3-3 3"/>',
  edit: '<path d="M16.5 4.5l3 3M4 20l1-4L16 5l3 3L8 19Z"/>',
  receipt: '<path d="M6 3.5h12v17l-2.2-1.4L13.5 21l-2.3-1.4L9 21l-2.2-1.4L4.5 21V5A1.5 1.5 0 0 1 6 3.5Z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  tag: '<path d="M3.5 12.5 12 4l8 .2.2 8-8.5 8.5a1.5 1.5 0 0 1-2.1 0l-6-6a1.5 1.5 0 0 1-.1-2.2Z"/><circle cx="15.5" cy="8.5" r="1.3"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5Z"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 2.5 14.5 0 17M12 3.5c-2.5 2.5-2.5 14.5 0 17"/>',
  trophy: '<path d="M7 4.5h10V9a5 5 0 0 1-10 0Z"/><path d="M7 5.5H4.5V7a2.5 2.5 0 0 0 2.5 2.5M17 5.5h2.5V7A2.5 2.5 0 0 1 17 9.5"/><path d="M12 14v3.5M9 20.5h6M9.5 17.5h5"/>',
  flame: '<path d="M12 3.5c1 3 4 3.5 4 7a4 4 0 0 1-8 0c0-1.2.5-2 1-2.5.3 1 1 1.5 1.5 1.5-.5-2 1.5-4 1.5-6Z"/>',
};
function Icon({ name, size = 24, color = 'currentColor', stroke = 1.7, fill = 'none', style }) {
  return React.createElement('svg', {
    width: size, height: size, viewBox: '0 0 24 24', fill,
    stroke: color, strokeWidth: stroke, strokeLinecap: 'round', strokeLinejoin: 'round',
    style, dangerouslySetInnerHTML: { __html: SUMA_ICON_PATHS[name] || '' },
  });
}
window.Icon = Icon;
