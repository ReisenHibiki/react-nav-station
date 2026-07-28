import sharp from "sharp";

// Minecraft head 第一层脸
const FACE = {
  left: 8,
  top: 8,
  width: 8,
  height: 8,
};

// Minecraft 64x64 skin 第二层帽子/overlay
const HAT = {
  left: 40,
  top: 8,
  width: 8,
  height: 8,
};

const HEAD_SIZE = 8;
const OUTPUT_SIZE = 256;

/**
 * 判断一张图片是否存在非透明像素
 *
 * Minecraft 第二层可能存在：
 * RGB 有颜色
 * 但是 alpha = 0
 *
 * 所以不能直接判断 RGB
 */
async function hasVisiblePixels(buffer: Buffer): Promise<boolean> {
  const { data } = await sharp(buffer)
    .ensureAlpha()
    .raw()
    .toBuffer({
      resolveWithObject: true,
    });

  // RGBA
  // 每4个byte: R G B A
  for (let i = 3; i < data.length; i += 4) {
    // alpha 不为0
    if (data[i] !== 0) {
      return true;
    }
  }

  return false;
}

/**
 * 生成 Minecraft 头像
 *
 * skinUrl:
 * Mojang texture url
 *
 * return:
 * WebP Buffer
 */
export async function generateHeadshot(skinUrl: string): Promise<Buffer> {
  /**
   * 下载 Minecraft skin
   */
  const response = await fetch(skinUrl);

  if (!response.ok) {
    throw new Error("Failed to download minecraft skin");
  }

  const skinBuffer = Buffer.from(await response.arrayBuffer());

  /**
   * 检查 skin 尺寸
   */
  const metadata = await sharp(skinBuffer).metadata();

  const width = metadata.width;
  const height = metadata.height;

  if (width !== 64 || (height !== 32 && height !== 64)) {
    throw new Error(`Unsupported minecraft skin size: ${width}x${height}`);
  }

  /**
   * 裁剪脸
   */
  const faceBuffer = await sharp(skinBuffer)
    .extract(FACE)
    .png()
    .toBuffer();

  /**
   * 创建透明画布
   *
   * 不直接 sharp(faceBuffer)
   * 防止 overlay alpha 问题
   */
  let layers: sharp.OverlayOptions[] = [
    {
      input: faceBuffer,
      left: 0,
      top: 0,
    },
  ];

  /**
   * 只有64x64才有第二层
   */
  if (height === 64) {
    const hatBuffer = await sharp(skinBuffer)
      .extract(HAT)
      .png()
      .toBuffer();

    const hasHat = await hasVisiblePixels(hatBuffer);

    if (hasHat) {
      layers.push({
        input: hatBuffer,
        left: 0,
        top: 0,
      });
    }
  }

  /**
   * 创建8x8透明头像
   */
  const headBuffer = await sharp({
    create: {
      width: HEAD_SIZE,
      height: HEAD_SIZE,
      channels: 4,
      background: {
        r: 0,
        g: 0,
        b: 0,
        alpha: 0,
      },
    },
  })
    .composite(layers)
    .png()
    .toBuffer();

  /**
   * 像素放大
   */
  const result = await sharp(headBuffer)
    .resize(OUTPUT_SIZE, OUTPUT_SIZE, {
      kernel: sharp.kernel.nearest,
    })
    .webp({
      quality: 90,
    })
    .toBuffer();

  return result;
}