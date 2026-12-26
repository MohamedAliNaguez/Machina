import { getContent } from '../lib/content';
import { repositoryContent } from '../data/repository';
import { turkishRetirement } from '../lib/turkish-retirement';

export async function GET() {
  return Response.json(turkishRetirement(await getContent(), repositoryContent));
}
