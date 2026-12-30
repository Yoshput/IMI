'use client';

import React from 'react';

interface WorkspaceAccessGateProps {
  children: React.ReactNode;
}

/**
 * Workspace access is open without login per team request.
 * Sensitive sections (/finance and /reports) remain separately protected by SensitiveGate.
 */
export function WorkspaceAccessGate({ children }: WorkspaceAccessGateProps) {
  return <>{children}</>;
}
