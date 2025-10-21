import { supabase } from './supabaseClient';

/**
 * Authentication functions
 */
export const auth = {
  // Sign up a new user
  signUp: async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    return { data, error };
  },

  // Sign in an existing user
  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  },

  // Sign out the current user
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Get the current session
  getSession: async () => {
    const { data, error } = await supabase.auth.getSession();
    return { data, error };
  },

  // Get the current user
  getUser: async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
  },
};

/**
 * Database operations
 */
export const db = {
  // Generic fetch function
  fetch: async (table, query = {}) => {
    let queryBuilder = supabase.from(table).select();
    
    if (query.filters) {
      query.filters.forEach(filter => {
        queryBuilder = queryBuilder.filter(filter.column, filter.operator, filter.value);
      });
    }
    
    if (query.orderBy) {
      queryBuilder = queryBuilder.order(query.orderBy.column, {
        ascending: query.orderBy.ascending
      });
    }
    
    if (query.limit) {
      queryBuilder = queryBuilder.limit(query.limit);
    }
    
    const { data, error } = await queryBuilder;
    return { data, error };
  },
  
  // Create a new record
  create: async (table, data) => {
    const { data: result, error } = await supabase.from(table).insert(data).select();
    return { data: result, error };
  },
  
  // Update a record
  update: async (table, id, data) => {
    const { data: result, error } = await supabase
      .from(table)
      .update(data)
      .eq('id', id)
      .select();
    return { data: result, error };
  },
  
  // Delete a record
  delete: async (table, id) => {
    const { data, error } = await supabase
      .from(table)
      .delete()
      .eq('id', id);
    return { data, error };
  },
  
  // Get a single record by id
  getById: async (table, id) => {
    const { data, error } = await supabase
      .from(table)
      .select()
      .eq('id', id)
      .single();
    return { data, error };
  },
};

/**
 * Storage operations
 */
export const storage = {
  // Upload a file
  upload: async (bucket, path, file) => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      });
    return { data, error };
  },
  
  // Download a file
  download: async (bucket, path) => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .download(path);
    return { data, error };
  },
  
  // Get a public URL for a file
  getPublicUrl: (bucket, path) => {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);
    return data.publicUrl;
  },
  
  // Delete a file
  delete: async (bucket, paths) => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .remove(paths);
    return { data, error };
  },
  
  // List all files in a bucket with an optional prefix
  list: async (bucket, prefix = '') => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(prefix);
    return { data, error };
  }
};