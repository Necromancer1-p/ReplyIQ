import * as authService from './auth.service.js';

export async function handleSignup(req, res, next) {
  try {
    const data = await authService.signup(req.body);
    return res.status(201).json(data);
  } catch (err) {
    return next(err);
  }
}

export async function handleLogin(req, res, next) {
  try {
    const data = await authService.login(req.body);
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
}

export async function handleGetMe(req, res, next) {
  try {
    const data = await authService.getMe(req.user);
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
}
