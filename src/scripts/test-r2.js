
import "dotenv/config";

import {
  ListObjectsV2Command
} from "@aws-sdk/client-s3";

import {
  r2Client,
  R2_BUCKET_NAME
} from "../config/r2.js";

async function testR2Connection() {
  try {
    const response = await r2Client.send(
      new ListObjectsV2Command({
        Bucket: R2_BUCKET_NAME,
        MaxKeys: 5
      })
    );

    console.log("Conexão com Cloudflare R2 realizada!");
    console.log("Bucket:", R2_BUCKET_NAME);
    console.log("Objetos encontrados:", response.KeyCount ?? 0);

  } catch (error) {
    console.error("Erro ao conectar com Cloudflare R2:");
    console.error(error.name);
    console.error(error.message);

    process.exitCode = 1;
  }
}

testR2Connection();
