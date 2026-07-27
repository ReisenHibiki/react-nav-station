// 先暂时使用一个Map映射表作为锁容器
// 预防缓存击穿减少对mojang服务器重复请求
const generating = new Map<string, Promise<any>>();

export function getAvatarLock(username: string) {
  return generating.get(username);
}

export function setAvatarLock(username: string, task: Promise<any>) {
  generating.set(username, task);
}

export function removeAvatarLock(username: string) {
  generating.delete(username);
}