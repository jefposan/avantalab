import type {ComponentProps} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import type ImportadorDespesasModal from '../components/ImportadorDespesasModal';
export type ImportadorHostProps=ComponentProps<typeof ImportadorDespesasModal>;
export type ImportadorHostEntry={empresaId:string;frameWindow:()=>Window|null;getProps:()=>ImportadorHostProps;getClient:()=>SupabaseClient;subscribe:(listener:()=>void)=>()=>void;ready:()=>void};
