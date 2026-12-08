
import {
  PutObjectCommand,
  DeleteObjectCommand
} from "@aws-sdk/client-s3";

import {
  r2Client,
  R2_BUCKET_NAME
} from "../config/r2.js";

import crypto from "crypto";

export async function uploadProfileImage(file) {
  const extension = file.mimetype.split("/")[1];

  const key = `profile-images/${crypto.randomUUID()}.${extension}`;

  await r2Client.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype
    })
  );

  return key;
}

export async function deleteProfileImage(key) {
  if (!key) return;

  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key
    })
  );
}
