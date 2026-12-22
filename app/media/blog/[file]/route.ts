import { serve } from "../../serve";
export async function GET(
  req: Request,
  context: { params: Promise<{ file: string }> },
) {
  return serve("blog", req, context);
}
