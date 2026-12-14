import { ImageResponse } from 'next/og';
import { CALCULATOR_TITLE } from '@/lib/calculator-content';

export const alt = `${CALCULATOR_TITLE} — BrighterBiz.ai`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const rows = [
  { label: 'Customer service', width: 88, value: '$9,800/yr' },
  { label: 'Admin & scheduling', width: 70, value: '$7,700/yr' },
  { label: 'Marketing & content', width: 44, value: '$4,900/yr' },
];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: 'linear-gradient(90deg, #ffffff 0%, #eff3f9 25%, #e3eaf5 50%, #eff3f9 75%, #ffffff 100%)',
          color: '#18181b',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: '#09090b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ width: 18, height: 18, borderRadius: 999, background: '#fde047' }} />
          </div>
          BrighterBiz.ai
        </div>

        <div style={{ display: 'flex', gap: 56, alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ fontSize: 70, fontWeight: 600, lineHeight: 1.05, letterSpacing: -2.5 }}>
              AI Savings Calculator
            </div>
            <div style={{ marginTop: 20, fontSize: 30, color: '#52525b', lineHeight: 1.35 }}>
              See the hours and dollars AI could save your small business. Free, in about a minute.
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              width: 400,
              padding: 28,
              borderRadius: 24,
              background: '#ffffff',
              border: '1px solid #e4e4e7',
            }}
          >
            {rows.map((row) => (
              <div key={row.label} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20 }}>
                  <span style={{ color: '#71717a' }}>{row.label}</span>
                  <span style={{ fontWeight: 600 }}>{row.value}</span>
                </div>
                <div style={{ display: 'flex', height: 10, borderRadius: 999, background: '#f4f4f5' }}>
                  <div style={{ width: `${row.width}%`, height: 10, borderRadius: 999, background: '#18181b' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size
  );
}
