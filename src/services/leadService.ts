import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

interface CreateLeadInput {
  name: string;
  email: string;
  gdprConsent: boolean;
  source: string;
}

interface ListLeadsParams {
  source?: string;
  limit: number;
  offset: number;
  sort: 'created_at_asc' | 'created_at_desc';
}

export class DuplicateLeadError extends Error {
  constructor() {
    super('Duplicate lead');
    this.name = 'DuplicateLeadError';
  }
}

export async function createLead(input: CreateLeadInput) {
  try {
    await prisma.lead.create({
      data: {
        name: input.name,
        email: input.email,
        gdprConsent: input.gdprConsent,
        source: input.source,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new DuplicateLeadError();
    }
    throw error;
  }
}

export async function listLeads(params: ListLeadsParams) {
  const where: Prisma.LeadWhereInput = {};
  if (params.source) {
    where.source = params.source;
  }

  const orderBy: Prisma.LeadOrderByWithRelationInput = {
    createdAt: params.sort === 'created_at_asc' ? 'asc' : 'desc',
  };

  const [data, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy,
      take: params.limit,
      skip: params.offset,
      select: {
        id: true,
        name: true,
        email: true,
        source: true,
        createdAt: true,
      },
    }),
    prisma.lead.count({ where }),
  ]);

  return { data, total, limit: params.limit, offset: params.offset };
}

export async function getAllLeadsForExport(source?: string) {
  const where: Prisma.LeadWhereInput = {};
  if (source) {
    where.source = source;
  }

  return prisma.lead.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });
}

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}
