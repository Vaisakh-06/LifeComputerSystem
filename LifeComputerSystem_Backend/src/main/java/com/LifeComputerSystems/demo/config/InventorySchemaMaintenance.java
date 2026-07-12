package com.LifeComputerSystems.demo.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class InventorySchemaMaintenance implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) {
        dropSingleColumnSkuConstraints();
        dropSingleColumnSkuIndexes();
    }

    private void dropSingleColumnSkuConstraints() {
        String sql = """
                SELECT nsp.nspname AS schema_name, con.conname AS constraint_name
                FROM pg_constraint con
                JOIN pg_class rel ON rel.oid = con.conrelid
                JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
                JOIN pg_attribute att ON att.attrelid = rel.oid AND att.attnum = ANY(con.conkey)
                WHERE con.contype = 'u'
                  AND rel.relname = 'inventory_items'
                GROUP BY nsp.nspname, con.conname
                HAVING COUNT(*) = 1 AND BOOL_AND(att.attname = 'sku')
                """;

        for (Map<String, Object> row : jdbcTemplate.queryForList(sql)) {
            jdbcTemplate.execute("ALTER TABLE "
                    + quoteIdentifier(row.get("schema_name").toString()) + "."
                    + quoteIdentifier("inventory_items")
                    + " DROP CONSTRAINT IF EXISTS "
                    + quoteIdentifier(row.get("constraint_name").toString()));
        }
    }

    private void dropSingleColumnSkuIndexes() {
        String sql = """
                SELECT nsp.nspname AS schema_name, idx_class.relname AS index_name
                FROM pg_index idx
                JOIN pg_class idx_class ON idx_class.oid = idx.indexrelid
                JOIN pg_class rel ON rel.oid = idx.indrelid
                JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
                JOIN pg_attribute att ON att.attrelid = rel.oid AND att.attnum = ANY(idx.indkey)
                LEFT JOIN pg_constraint con ON con.conindid = idx.indexrelid
                WHERE idx.indisunique = true
                  AND con.oid IS NULL
                  AND rel.relname = 'inventory_items'
                GROUP BY nsp.nspname, idx_class.relname
                HAVING COUNT(*) = 1 AND BOOL_AND(att.attname = 'sku')
                """;

        for (Map<String, Object> row : jdbcTemplate.queryForList(sql)) {
            jdbcTemplate.execute("DROP INDEX IF EXISTS "
                    + quoteIdentifier(row.get("schema_name").toString()) + "."
                    + quoteIdentifier(row.get("index_name").toString()));
        }
    }

    private String quoteIdentifier(String value) {
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
}
