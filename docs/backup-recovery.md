# Configuración de Backup y Recuperación - FamilyExpense

## 🔒 Estrategia de Backup

Supabase proporciona backup automático en todos los planes, pero es importante configurar estrategias adicionales para un MVP de producción.

## 📋 Configuraciones Requeridas

### 1. Backup Automático de Supabase

**Ya incluido por defecto:**
- ✅ Backups diarios automáticos (retenidos por 7 días en plan gratuito)
- ✅ Point-in-time recovery hasta 7 días atrás
- ✅ Réplicas automáticas para alta disponibilidad

### 2. Backup Personalizado (Recomendado)

#### Script de Backup SQL
```bash
#!/bin/bash
# backup-database.sh

# Variables de configuración
PROJECT_URL="your_supabase_project_url"
ANON_KEY="your_supabase_anon_key"
SERVICE_KEY="your_supabase_service_role_key"
BACKUP_DIR="/path/to/backups"
DATE=$(date +"%Y%m%d_%H%M%S")

# Crear directorio de backup si no existe
mkdir -p "$BACKUP_DIR"

# Backup de esquema
pg_dump --host=db.$PROJECT_URL.supabase.co \
        --port=5432 \
        --username=postgres \
        --no-password \
        --schema-only \
        --file="$BACKUP_DIR/schema_$DATE.sql" \
        postgres

# Backup de datos
pg_dump --host=db.$PROJECT_URL.supabase.co \
        --port=5432 \
        --username=postgres \
        --no-password \
        --data-only \
        --file="$BACKUP_DIR/data_$DATE.sql" \
        postgres

# Comprimir backups
gzip "$BACKUP_DIR/schema_$DATE.sql"
gzip "$BACKUP_DIR/data_$DATE.sql"

echo "Backup completado: $DATE"
```

#### Configurar Cron Job
```bash
# Ejecutar backup diario a las 2:00 AM
0 2 * * * /path/to/backup-database.sh
```

### 3. Backup de Archivos (Imágenes/Recibos)

#### Script de Sincronización de Storage
```bash
#!/bin/bash
# backup-storage.sh

# Configuración
PROJECT_URL="your_supabase_project_url"
SERVICE_KEY="your_supabase_service_role_key"
BACKUP_DIR="/path/to/storage/backups"

# Crear directorio si no existe
mkdir -p "$BACKUP_DIR"

# Usar rclone o aws cli para sincronizar storage
# (Configurar según tu proveedor de almacenamiento)

echo "Storage backup completado"
```

## 🔄 Procedimientos de Recuperación

### 1. Recuperación de Base de Datos

#### Desde Backup Automático de Supabase
1. Acceder al Dashboard de Supabase
2. Ir a Settings → Database
3. Buscar "Point in time recovery"
4. Seleccionar fecha y hora de recuperación
5. Confirmar restauración

#### Desde Backup Personalizado
```bash
# Restaurar esquema
gunzip -c schema_YYYYMMDD_HHMMSS.sql.gz | psql -h db.your-project.supabase.co -p 5432 -U postgres -d postgres

# Restaurar datos
gunzip -c data_YYYYMMDD_HHMMSS.sql.gz | psql -h db.your-project.supabase.co -p 5432 -U postgres -d postgres
```

### 2. Recuperación de Disaster Recovery

#### Plan de Contingencia
1. **Identificar el problema**
   - Pérdida de datos
   - Corrupción de base de datos
   - Fallo completo del servicio

2. **Evaluar el alcance**
   - ¿Qué datos se perdieron?
   - ¿Cuándo ocurrió el problema?
   - ¿Qué funcionalidades se ven afectadas?

3. **Ejecutar recuperación**
   - Usar backup más reciente disponible
   - Notificar a usuarios del tiempo de inactividad
   - Verificar integridad de datos restaurados

4. **Validación post-recuperación**
   - Probar funcionalidades críticas
   - Verificar autenticación
   - Comprobar integridad referencial
   - Validar permisos RLS

## 📊 Monitoreo y Alertas

### 1. Configurar Alertas en Supabase

```sql
-- Función para alertas de uso excesivo
CREATE OR REPLACE FUNCTION check_storage_usage()
RETURNS void AS $$
BEGIN
  -- Verificar uso de almacenamiento
  IF (SELECT pg_database_size(current_database())/1024/1024) > 400 THEN -- 400MB límite
    RAISE NOTICE 'Database size approaching limit';
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Programar verificación diaria
SELECT cron.schedule('storage-check', '0 6 * * *', 'SELECT check_storage_usage();');
```

### 2. Alertas por Email (opcional)

```javascript
// vercel-function/monitor.js
export default async function handler(req, res) {
  try {
    // Verificar salud de la base de datos
    const { data, error } = await supabase
      .from('profiles')
      .select('count')
      .limit(1)

    if (error) {
      // Enviar alerta por email
      await sendAlert('Database connection failed', error.message)
    }

    res.status(200).json({ status: 'healthy' })
  } catch (error) {
    await sendAlert('Monitoring failed', error.message)
    res.status(500).json({ error: 'Health check failed' })
  }
}
```

## 🧪 Testing de Recuperación

### 1. Procedimiento de Testing Mensual
```bash
#!/bin/bash
# test-recovery.sh

echo "=== INICIANDO TEST DE RECUPERACIÓN ==="

# 1. Crear backup de test
./backup-database.sh

# 2. Crear base de datos temporal para testing
createdb -h db.your-project.supabase.co -p 5432 -U postgres recovery_test

# 3. Restaurar backup en BD temporal
latest_schema=$(ls -t $BACKUP_DIR/schema_*.sql.gz | head -1)
latest_data=$(ls -t $BACKUP_DIR/data_*.sql.gz | head -1)

gunzip -c $latest_schema | psql -h db.your-project.supabase.co -p 5432 -U postgres -d recovery_test
gunzip -c $latest_data | psql -h db.your-project.supabase.co -p 5432 -U postgres -d recovery_test

# 4. Verificar integridad
psql -h db.your-project.supabase.co -p 5432 -U postgres -d recovery_test -c "
  SELECT 
    schemaname,
    tablename,
    n_tup_ins as inserts,
    n_tup_upd as updates,
    n_tup_del as deletes
  FROM pg_stat_user_tables;
"

# 5. Limpiar BD temporal
dropdb -h db.your-project.supabase.co -p 5432 -U postgres recovery_test

echo "=== TEST DE RECUPERACIÓN COMPLETADO ==="
```

## 📋 Checklist de Configuración

### Configuración Inicial
- [ ] Verificar backups automáticos activados en Supabase
- [ ] Configurar backup personalizado con cron job
- [ ] Crear scripts de recuperación
- [ ] Documentar procedimientos de disaster recovery
- [ ] Configurar monitoreo y alertas

### Tareas Mensuales
- [ ] Ejecutar test de recuperación
- [ ] Verificar tamaño de backups
- [ ] Limpiar backups antiguos (mantener últimos 30 días)
- [ ] Revisar y actualizar scripts
- [ ] Probar notificaciones de alertas

### En caso de Emergencia
- [ ] Mantener la calma y evaluar la situación
- [ ] Identificar el backup más reciente
- [ ] Comunicar a usuarios el tiempo estimado de recuperación
- [ ] Ejecutar procedimiento de recuperación
- [ ] Validar integridad de datos restaurados
- [ ] Documentar el incidente y mejoras

## 🔐 Seguridad de Backups

### 1. Cifrado de Backups
```bash
# Cifrar backup antes de almacenar
gpg --cipher-algo AES256 --compress-algo 1 --s2k-mode 3 \
    --s2k-digest-algo SHA256 --s2k-count 65536 \
    --symmetric --output backup_encrypted.gpg backup.sql
```

### 2. Almacenamiento Seguro
- Usar servicios de almacenamiento cifrado (AWS S3, Google Cloud Storage)
- Implementar control de acceso estricto
- Rotar claves de cifrado regularmente
- Mantener backups en múltiples ubicaciones geográficas

### 3. Control de Acceso
```bash
# Configurar permisos restrictivos
chmod 600 backup_*.sql.gz
chown backup-user:backup-group backup_*.sql.gz
```

## 📞 Contactos de Emergencia

```
Administrador Técnico: tu-email@dominio.com
Supabase Support: support@supabase.com
Proveedor de Hosting: [contacto-hosting]
```

## 📝 Log de Cambios

- **v1.0** - Configuración inicial de backup y recuperación
- **v1.1** - Añadidas alertas y monitoreo
- **v1.2** - Implementación de testing automatizado

---

**Nota importante:** Este documento debe actualizarse cada vez que se realicen cambios en la infraestructura o esquema de la base de datos.
