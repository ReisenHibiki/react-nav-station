// Older wallet tabs may still post to the retired endpoint.
export function POST() {
  return Response.json({ error: "每日签到已改为挖矿，请前往鲨鱼矿场" }, { status: 410 });
}
