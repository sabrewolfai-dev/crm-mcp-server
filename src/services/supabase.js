const { createClient } = require('@supabase/supabase-js');
const logger = require('../utils/logger');

class SupabaseService {
  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY
    );
  }

  async executeQuery(table, operation, data = null, filters = null) {
    try {
      let query = this.supabase.from(table);

      switch (operation.toLowerCase()) {
        case 'select':
          if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
              query = query.eq(key, value);
            });
          }
          const { data: result, error } = await query.select();
          if (error) throw error;
          return result;

        case 'insert':
          const { data: insertResult, error: insertError } = await query.insert(data).select();
          if (insertError) throw insertError;
          return insertResult;

        case 'update':
          if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
              query = query.eq(key, value);
            });
          }
          const { data: updateResult, error: updateError } = await query.update(data).select();
          if (updateError) throw updateError;
          return updateResult;

        case 'delete':
          if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
              query = query.eq(key, value);
            });
          }
          const { data: deleteResult, error: deleteError } = await query.delete().select();
          if (deleteError) throw deleteError;
          return deleteResult;

        default:
          throw new Error(`Unsupported operation: ${operation}`);
      }
    } catch (error) {
      logger.error('Supabase query error:', error);
      throw error;
    }
  }

  async getTables() {
    try {
      const { data, error } = await this.supabase
        .from('information_schema.tables')
        .select('table_name')
        .eq('table_schema', 'public');
      
      if (error) throw error;
      return data.map(table => table.table_name);
    } catch (error) {
      logger.error('Error fetching tables:', error);
      throw error;
    }
  }
}

module.exports = new SupabaseService();
