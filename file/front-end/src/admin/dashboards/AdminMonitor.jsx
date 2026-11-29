import { useState } from "react";
import styles from "../AdminLayout.module.css";

// 메뉴(모드) 하나당 Kibana 대시보드 하나를 연결한다.
// url 은 프런트 루트의 .env 에서 읽는다. (Vite 는 VITE_ 로 시작하는 키만 코드에서 읽을 수 있다)
const MODES = {
  live: {
    title: '실시간 모니터링',
    desc: '최근 15분의 데이터를 10초마다 자동으로 갱신합니다.',
    url: import.meta.env.VITE_KIBANA_REALTIME_URL,
    periods: [{ key: 'live', label: '최근 15분', from: 'now-15m', live: true }],
  },
  ops: {
    title: '운영 대시보드',
    desc: '최근 24시간의 운영 지표입니다.',
    url: import.meta.env.VITE_KIBANA_OPS_URL,
    periods: [{ key: 'day', label: '최근 24시간', from: 'now-24h' }],
  },
  report: {
    title: '주간/월간 리포트',
    desc: '기간을 선택해 주간·월간 지표를 확인합니다.',
    url: import.meta.env.VITE_KIBANA_REPORT_URL,
    periods: [
      { key: 'week', label: '주간(7일)', from: 'now-7d' },
      { key: 'month', label: '월간(30일)', from: 'now-30d' },
    ],
  },
};

// Kibana 주소에 임베드 옵션, 보기 모드, 시간 범위를 붙인다.
function buildUrl(base, period) {
  if (!base) return '';
  const refresh = period.live ? '(pause:!f,value:10000)' : '(pause:!t,value:60000)';
  const g = `(refreshInterval:${refresh},time:(from:${period.from},to:now))`;
  return `${base}?embed=true&hide-filter-bar=true&_a=(viewMode:view)&_g=${g}`;
}

const btn = (active) => ({
  padding: '6px 14px',
  marginRight: 8,
  border: '1px solid #aaa',
  borderRadius: 6,
  cursor: 'pointer',
  fontSize: 14,
  background: active ? '#dedede' : '#fff',
  color: active ? '#D47575' : '#000',
});

export default function AdminMonitor({ mode = 'live' }) {
  const cfg = MODES[mode] ?? MODES.live;
  const [periodKey, setPeriodKey] = useState(null);

  // 메뉴를 옮기면 저장된 periodKey 가 현재 모드에 없을 수 있으므로 첫 번째 기간으로 대체한다.
  const period = cfg.periods.find((p) => p.key === periodKey) ?? cfg.periods[0];
  const src = buildUrl(cfg.url, period);
  const hasPeriodButtons = cfg.periods.length > 1;

  return (
    <>
      <div className={styles.pageTitle}>{cfg.title}</div>
      <div className={styles.titleDes}>{cfg.desc}</div>

      {hasPeriodButtons && (
        <div style={{ margin: '20px 0 10px' }}>
          {cfg.periods.map((p) => (
            <button key={p.key} style={btn(p.key === period.key)} onClick={() => setPeriodKey(p.key)}>
              {p.label}
            </button>
          ))}
        </div>
      )}

      {src ? (
        <iframe
          key={src}
          title={`kibana-${mode}-${period.key}`}
          src={src}
          style={{
            width: '100%',
            height: 560,
            marginTop: hasPeriodButtons ? 0 : 20,
            border: '1px solid #aaa',
            borderRadius: 12,
            background: '#fff',
          }}
        />
      ) : (
        <p>.env 의 VITE_KIBANA_*_URL 설정을 확인하세요.</p>
      )}
    </>
  );
}
