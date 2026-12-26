'use client';

import { useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';

import { logger } from '@/lib/logger';
import { getAuthToken } from '@/services/api';
import type { Message, Telemetry, Thread } from '@/types';

export type SocketConnectionStatus =
  | 'connected'
  | 'reconnecting'
  | 'disconnected';

interface UseSocketOptions {
  enabled: boolean;
  onMessageNew?: (payload: { threadId: string; message: Message }) => void;
  onThreadUpdated?: (payload: { thread: Thread }) => void;
  onTelemetryUpdated?: (payload: { telemetry: Telemetry }) => void;
}

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

export function useSocket({
  enabled,
  onMessageNew,
  onThreadUpdated,
  onTelemetryUpdated,
}: UseSocketOptions) {
  const [connectionStatus, setConnectionStatus] =
    useState<SocketConnectionStatus>('disconnected');

  const handlersRef = useRef({
    onMessageNew,
    onThreadUpdated,
    onTelemetryUpdated,
  });

  useEffect(() => {
    handlersRef.current = {
      onMessageNew,
      onThreadUpdated,
      onTelemetryUpdated,
    };
  }, [onMessageNew, onThreadUpdated, onTelemetryUpdated]);

  useEffect(() => {
    if (!enabled) {
      setConnectionStatus('disconnected');
      return;
    }

    const token = getAuthToken();
    if (!token) {
      setConnectionStatus('disconnected');
      return;
    }

    const socket: Socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      setConnectionStatus('connected');
    });

    socket.on('disconnect', (reason) => {
      logger.warn('hooks/useSocket', 'Socket disconnected', { reason });
      setConnectionStatus(
        reason === 'io client disconnect' ? 'disconnected' : 'reconnecting',
      );
    });

    socket.io.on('reconnect_attempt', () => {
      setConnectionStatus('reconnecting');
    });

    socket.on('connect_error', (err) => {
      logger.warn('hooks/useSocket', 'Socket connection error', {
        error: err,
      });
      setConnectionStatus('reconnecting');
    });

    socket.on('message:new', (payload: { threadId: string; message: Message }) => {
      handlersRef.current.onMessageNew?.(payload);
    });

    socket.on('thread:updated', (payload: { thread: Thread }) => {
      handlersRef.current.onThreadUpdated?.(payload);
    });

    socket.on('telemetry:updated', (payload: { telemetry: Telemetry }) => {
      handlersRef.current.onTelemetryUpdated?.(payload);
    });

    return () => {
      socket.disconnect();
    };
  }, [enabled]);

  return { connectionStatus };
}
