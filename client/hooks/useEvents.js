const _t = (s) => new Date(Date.now() - s * 1000).toISOString();

const MOCK_EVENTS = [
  { event_id:'m1',  module:'secure_univio', severity:'warning',  status:'suspicious', timestamp:_t(120),  ip_address:'197.232.4.12', detail:'Double-extension file detected: report.pdf.exe' },
  { event_id:'m2',  module:'api_anomaly',   severity:'critical', status:'threat',     timestamp:_t(240),  ip_address:'41.185.22.7',  detail:'Isolation Forest score 0.94 — burst 87 req/min' },
  { event_id:'m3',  module:'safecharge',    severity:'warning',  status:'vulnerable', timestamp:_t(360),  ip_address:'10.0.1.4',     detail:'Firmware v1.2.1 below baseline v1.3.0' },
  { event_id:'m4',  module:'secure_univio', severity:'normal',   status:'verified',   timestamp:_t(480),  ip_address:'196.25.10.3',  detail:'SHA-256 chain intact — risk score 0.12' },
  { event_id:'m5',  module:'api_anomaly',   severity:'warning',  status:'warning',    timestamp:_t(600),  ip_address:'197.156.8.44', detail:'Elevated 4xx rate: 34% over 5-min window' },
  { event_id:'m6',  module:'safecharge',    severity:'critical', status:'unsafe',     timestamp:_t(720),  ip_address:'10.0.1.7',     detail:'Tamper flag raised — physical intrusion suspected' },
  { event_id:'m7',  module:'secure_univio', severity:'critical', status:'rejected',   timestamp:_t(840),  ip_address:'105.27.6.99',  detail:'MIME mismatch: claimed PDF, detected ZIP' },
  { event_id:'m8',  module:'api_anomaly',   severity:'normal',   status:'normal',     timestamp:_t(960),  ip_address:'41.75.3.2',    detail:'Traffic nominal — score 0.08' },
  { event_id:'m9',  module:'safecharge',    severity:'normal',   status:'safe',       timestamp:_t(1080), ip_address:'10.0.1.2',     detail:'Station healthy — firmware current' },
  { event_id:'m10', module:'secure_univio', severity:'warning',  status:'suspicious', timestamp:_t(1200), ip_address:'196.216.2.50', detail:'Macro-enabled format submitted: form.xlsm' },
  { event_id:'m11', module:'api_anomaly',   severity:'critical', status:'threat',     timestamp:_t(1320), ip_address:'41.185.22.7',  detail:'IP entropy spike — 47 distinct IPs in 60s' },
  { event_id:'m12', module:'safecharge',    severity:'warning',  status:'vulnerable', timestamp:_t(1440), ip_address:'10.0.1.5',     detail:'High-velocity transactions: 312 in 10 min' },
  { event_id:'m13', module:'secure_univio', severity:'normal',   status:'verified',   timestamp:_t(1560), ip_address:'105.26.3.11',  detail:'Document verified — provenance confirmed' },
  { event_id:'m14', module:'api_anomaly',   severity:'warning',  status:'warning',    timestamp:_t(1680), ip_address:'197.232.9.88', detail:'Payload size anomaly: avg 14KB vs baseline 2KB' },
  { event_id:'m15', module:'safecharge',    severity:'normal',   status:'safe',       timestamp:_t(1800), ip_address:'10.0.1.3',     detail:'Routine check passed' },
];

const MOCK_SUMMARY = {
  secure_univio: { total: 7, critical: 1, warning: 2, normal: 4 },
  api_anomaly:   { total: 5, critical: 2, warning: 2, normal: 1 },
  safecharge:    { total: 5, critical: 1, warning: 2, normal: 2 },
};

export function useEvents({ module, limit = 50 } = {}) {
  const events = module
    ? MOCK_EVENTS.filter((e) => e.module === module).slice(0, limit)
    : MOCK_EVENTS.slice(0, limit);

  return {
    events,
    summary: MOCK_SUMMARY,
    loading: false,
    error:   null,
    refresh: () => {},
  };
}
