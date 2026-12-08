const MODALITY_META: Record<string, { label: string; path: React.ReactNode }> = {
  text: {
    label: "文本",
    path: (
      <>
        <path d="M3 3.5h10M8 3.5V13" />
        <path d="M5.5 13h5" />
      </>
    ),
  },
  image: {
    label: "图片",
    path: (
      <>
        <rect x="2" y="3" width="12" height="10" />
        <circle cx="5.5" cy="6.2" r="1" />
        <path d="M2 11l3.5-3.5 3 3 2.5-2.5 3 3" />
      </>
    ),
  },
  video: {
    label: "视频",
    path: (
      <>
        <rect x="1.5" y="4.5" width="9" height="7" />
        <path d="M10.5 8l4-2.5v5L10.5 8z" />
      </>
    ),
  },
  audio: {
    label: "语音",
    path: (
      <>
        <path d="M3 6.5v3M6 4.5v7M9 2.5v11M12 5.5v5" />
      </>
    ),
  },
  pdf: {
    label: "文档",
    path: (
      <>
        <path d="M4 1.5h5.5L13 5v9.5H4V1.5z" />
        <path d="M9.5 1.5V5H13" />
        <path d="M6 8.5h5M6 11h5" />
      </>
    ),
  },
};

export function ModalityIcon({ modality }: { modality: string }) {
  const meta = MODALITY_META[modality];
  if (!meta) return null;
  return (
    <svg
      className="modality-icon"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      role="img"
      aria-label={meta.label}
    >
      <title>{meta.label}</title>
      {meta.path}
    </svg>
  );
}

export function ModalityGroup({ input, output }: { input: string[]; output: string[] }) {
  return (
    <span className="modality-cell">
      <span className="modality-set" aria-label="输入模态">
        {input.map((modality) => (
          <ModalityIcon key={modality} modality={modality} />
        ))}
      </span>
      <span className="modality-slash" aria-hidden="true">
        /
      </span>
      <span className="modality-set" aria-label="输出模态">
        {output.map((modality) => (
          <ModalityIcon key={modality} modality={modality} />
        ))}
      </span>
    </span>
  );
}
