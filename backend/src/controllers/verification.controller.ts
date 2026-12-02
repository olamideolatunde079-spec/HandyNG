import { Request, Response, NextFunction } from 'express';
import { sendCreated, sendSuccess } from '../types/api';
import {
  getMyVerificationStatus,
  getVerificationRequest,
  listVerificationRequests,
  reviewVerificationRequest,
  submitVerification,
} from '../services/verification.service';
import {
  ReviewVerificationInput,
  SubmitVerificationInput,
} from '../validators/verification.validator';
import { ApiError } from '../middleware/errorHandler';

/**
 * Check the actual file signature instead of trusting
 * the filename or MIME type supplied by the browser.
 */
function validateVerificationFile(buffer: Buffer, mimetype: string): void {
  const isJpeg =
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;

  const isPng =
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );

  const isWebp =
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP";

  const isPdf =
    buffer.length >= 5 &&
    buffer.toString("ascii", 0, 5) === "%PDF-";

  const valid =
    (mimetype === "image/jpeg" && isJpeg) ||
    (mimetype === "image/png" && isPng) ||
    (mimetype === "image/webp" && isWebp) ||
    (mimetype === "application/pdf" && isPdf);

  if (!valid) {
    throw new ApiError(
      400,
      "INVALID_FILE_CONTENT",
      "The file contents do not match the selected file type. Upload a valid JPEG, PNG, WEBP or PDF document."
    );
  }
}

export async function submitVerificationHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const file = req.file;
    if (!file) {
      throw new ApiError(400, 'DOCUMENT_REQUIRED', 'Choose a document to submit');
    }

    // Reject files whose actual contents do not match their MIME type.
    validateVerificationFile(file.buffer, file.mimetype);

    const request = await submitVerification(
      req.user!.id,
      req.body as SubmitVerificationInput,
      file.buffer,
      file.mimetype
    );
    sendCreated(res, request, 'Verification documents submitted');
  } catch (err) {
    next(err);
  }
}

export async function getMyVerificationStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    sendSuccess(res, await getMyVerificationStatus(req.user!.id));
  } catch (err) {
    next(err);
  }
}

export async function listVerificationRequestsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const status = req.query.status;
    if (status !== undefined && !['pending', 'verified', 'rejected'].includes(String(status))) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Status must be pending, verified or rejected');
    }
    sendSuccess(res, await listVerificationRequests(status ? String(status) : undefined));
  } catch (err) {
    next(err);
  }
}

export async function getVerificationRequestHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    sendSuccess(res, await getVerificationRequest(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function reviewVerificationRequestHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const request = await reviewVerificationRequest(
      req.params.id,
      req.user!.id,
      req.body as ReviewVerificationInput
    );
    sendSuccess(res, request, 'Verification request reviewed');
  } catch (err) {
    next(err);
  }
}