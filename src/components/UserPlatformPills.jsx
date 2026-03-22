import { USER_PLATFORM_OPTIONS } from '../utils/userPlatforms';

const CYAN = '#22d3ee';

export function UserPlatformPills({ value, onChange, label = 'Platform', optionalHint }) {
  return (
    <div>
      <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-2">
        {label}
        {optionalHint ? (
          <span className="normal-case tracking-normal font-medium text-white/25"> {optionalHint}</span>
        ) : null}
      </p>
      <div className="flex flex-wrap gap-2">
        {USER_PLATFORM_OPTIONS.map((p) => {
          const sel = value === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onChange(sel ? null : p.id)}
              aria-label={p.label}
              aria-pressed={sel}
              className="px-2.5 py-1.5 rounded-full text-[10px] font-bold tracking-wide uppercase border transition-all min-w-[2.5rem]"
              style={
                sel
                  ? {
                      color: CYAN,
                      borderColor: 'rgba(34,211,238,0.75)',
                      backgroundColor: 'rgba(34,211,238,0.12)',
                      boxShadow: '0 0 18px rgba(34,211,238,0.35)',
                    }
                  : {
                      color: 'rgba(255,255,255,0.45)',
                      borderColor: 'rgba(255,255,255,0.1)',
                      backgroundColor: 'rgba(255,255,255,0.03)',
                    }
              }
            >
              {p.abbr}
            </button>
          );
        })}
      </div>
    </div>
  );
}
