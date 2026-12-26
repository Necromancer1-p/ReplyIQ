import { z } from 'zod';

import { AppError } from '../../middleware/errorHandler.js';
import * as channelsService from './channels.service.js';

const channelEnum = z.enum(['web', 'whatsapp', 'instagram']);
const uuidSchema = z.string().uuid('Invalid widget key');

export async function handleGetChannels(req, res, next) {
  try {
    const data = await channelsService.getChannels(req.user.tenantId);
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
}

export async function handleToggleChannel(req, res, next) {
  try {
    const channelCheck = channelEnum.safeParse(req.params.channel);
    if (!channelCheck.success) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid channel'));
    }

    const channel = await channelsService.toggleChannel(
      req.user.tenantId,
      channelCheck.data,
      req.body.isEnabled,
    );
    return res.status(200).json({ channel });
  } catch (err) {
    return next(err);
  }
}

export async function handleSimulate(req, res, next) {
  try {
    const data = await channelsService.simulateInbound(
      req.user.tenantId,
      req.body,
    );
    return res.status(201).json(data);
  } catch (err) {
    return next(err);
  }
}

export async function handleWidgetPostMessage(req, res, next) {
  try {
    const keyCheck = uuidSchema.safeParse(req.params.widgetKey);
    if (!keyCheck.success) {
      return next(new AppError(404, 'WIDGET_NOT_FOUND', 'Invalid widget key'));
    }

    const data = await channelsService.postWidgetMessage(
      keyCheck.data,
      req.body,
    );
    return res.status(201).json(data);
  } catch (err) {
    return next(err);
  }
}

export async function handleWidgetGetThread(req, res, next) {
  try {
    const keyCheck = uuidSchema.safeParse(req.params.widgetKey);
    if (!keyCheck.success) {
      return next(new AppError(404, 'WIDGET_NOT_FOUND', 'Invalid widget key'));
    }

    const data = await channelsService.getWidgetThread(
      keyCheck.data,
      req.params.customerExternalId,
    );
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
}
