import { createHash } from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  EXPERIENCES_DATA,
  PROJECTS_DATA,
  type ExperienceItem,
  type ProjectCaseStudy,
} from '@/data/portfolio';
import type { ContactSubmissionInput } from '@/lib/schemas';

function getSupabaseClient(useServiceRole = false): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = useServiceRole
    ? process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return null;
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function getProjects(): Promise<{
  projects: ProjectCaseStudy[];
  source: 'supabase' | 'seed';
}> {
  const client = getSupabaseClient(false);
  if (!client) {
    return { projects: PROJECTS_DATA, source: 'seed' };
  }

  try {
    const { data, error } = await client
      .from('projects')
      .select(
        'slug, index_label, title, timeframe, domain, hook, problem, architecture, stack, sort_order'
      )
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return { projects: PROJECTS_DATA, source: 'seed' };
    }

    const mapped: ProjectCaseStudy[] = data.map((row) => ({
      slug: row.slug,
      indexLabel: row.index_label,
      title: row.title,
      timeframe: row.timeframe,
      domain: row.domain,
      hook: row.hook,
      problem: row.problem,
      architecture: row.architecture,
      stack: Array.isArray(row.stack) ? row.stack : [],
      sortOrder: row.sort_order,
    }));

    return { projects: mapped, source: 'supabase' };
  } catch {
    return { projects: PROJECTS_DATA, source: 'seed' };
  }
}

export async function getExperiences(): Promise<{
  experiences: ExperienceItem[];
  source: 'supabase' | 'seed';
}> {
  const client = getSupabaseClient(false);
  if (!client) {
    return { experiences: EXPERIENCES_DATA, source: 'seed' };
  }

  try {
    const { data, error } = await client
      .from('experiences')
      .select('id, organization, role, timeframe, summary, category, sort_order')
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return { experiences: EXPERIENCES_DATA, source: 'seed' };
    }

    const mapped: ExperienceItem[] = data.map((row) => ({
      id: row.id,
      organization: row.organization,
      role: row.role,
      timeframe: row.timeframe,
      summary: row.summary,
      category: row.category === 'leadership' ? 'leadership' : 'internship',
      sortOrder: row.sort_order,
    }));

    return { experiences: mapped, source: 'supabase' };
  } catch {
    return { experiences: EXPERIENCES_DATA, source: 'seed' };
  }
}

export function hashIpAddress(ip: string): string {
  return createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

export async function saveContactMessage(
  payload: ContactSubmissionInput,
  ipHash: string
): Promise<{ ok: boolean; storage: 'supabase' | 'local-buffer'; id: string }> {
  const client = getSupabaseClient(true);
  const fallbackId = `msg_${Date.now().toString(36)}`;

  if (!client) {
    return { ok: true, storage: 'local-buffer', id: fallbackId };
  }

  const { data, error } = await client
    .from('contact_messages')
    .insert({
      name: payload.name,
      email: payload.email,
      organization: payload.organization || null,
      message: payload.message,
      ip_hash: ipHash,
    })
    .select('id')
    .single();

  if (error) {
    throw new Error(`Database write failed: ${error.message}`);
  }

  return {
    ok: true,
    storage: 'supabase',
    id: data?.id ?? fallbackId,
  };
}
