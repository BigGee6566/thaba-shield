// Design tokens — logo-sampled values from §13A of MVP_Description_2.md
// Rule: red = brand accent (from logo). blue = structural. green/amber = status only.

export const dark = {
  bg: {
    deep:  '#04183A',   // deep navy — sampled from logo background
    panel: '#0A2347',   // shield-navy — raised panels
    elev:  '#122B52',   // elevated cards
  },
  brand: {
    blue: '#1E63D8',    // structural: tabs, links, info chips
    red:  '#D81E2C',    // brand accent (logo red): CTAs, "Shield" wordmark, critical status
  },
  status: {
    green: '#2FAE5A',   // verified / safe / normal
    amber: '#F2A100',   // warning / vulnerable / suspicious
    red:   '#D81E2C',   // critical / unsafe / threat / rejected (= brand.red)
  },
  chrome: '#C9D2DD',    // shield rim silver — hairline borders, metallic accents
  ink: {
    primary: '#E8EEF7',
    muted:   '#93A4BF',
    hairline: 'rgba(201,210,221,0.10)',  // chrome at 10% opacity
  },
};

export const light = {
  bg: {
    deep:  '#FFFFFF',
    panel: '#F4F7FB',
    elev:  '#E8EEF7',
  },
  brand: {
    blue: '#1E63D8',
    red:  '#D81E2C',
  },
  status: {
    green: '#1E9149',
    amber: '#C68500',
    red:   '#B01C2E',
  },
  chrome: '#6B7A99',
  ink: {
    primary: '#0A1428',
    muted:   '#4A5568',
    hairline: 'rgba(10,20,40,0.08)',
  },
};

// Severity → colour (canonical — drives StatusChip, MapPanel, SeverityPie)
export function severityColor(severity, theme = dark) {
  switch (severity) {
    case 'critical': return theme.status.red;
    case 'warning':  return theme.status.amber;
    case 'info':
    case 'normal':   return theme.status.green;
    default:         return theme.ink.muted;
  }
}

// Status string → colour
export function statusColor(status, theme = dark) {
  switch (status) {
    case 'verified':
    case 'safe':
    case 'normal':      return theme.status.green;
    case 'suspicious':
    case 'vulnerable':
    case 'warning':     return theme.status.amber;
    case 'rejected':
    case 'unsafe':
    case 'threat':      return theme.status.red;
    default:            return theme.ink.muted;
  }
}

// Status string → MaterialIcons icon name
export function statusIcon(status) {
  switch (status) {
    case 'verified':
    case 'safe':
    case 'normal':      return 'check-circle';
    case 'suspicious':
    case 'vulnerable':
    case 'warning':     return 'warning';
    case 'rejected':
    case 'unsafe':
    case 'threat':      return 'error';
    default:            return 'help';
  }
}
