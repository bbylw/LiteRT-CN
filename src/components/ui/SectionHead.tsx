import React from 'react';

interface SectionHeadProps {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  aside?: React.ReactNode;
}

export const SectionHead: React.FC<SectionHeadProps> = ({
  index,
  eyebrow,
  title,
  lead,
  aside
}) => (
  <header className="sec-head">
    <div className="sec-head__index">{index}</div>
    <div>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="sec-title">{title}</h2>
      {lead ? <p className="sec-lead">{lead}</p> : null}
      {aside ? <div className="sec-head__aside">{aside}</div> : null}
    </div>
  </header>
);
