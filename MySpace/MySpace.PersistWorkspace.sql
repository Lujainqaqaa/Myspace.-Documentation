BEGIN TRANSACTION;
CREATE TABLE [workspace_records] (
    [workspace_id] uniqueidentifier NOT NULL,
    [storage_key] nvarchar(400) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [json_value] nvarchar(max) NULL,
    CONSTRAINT [PK_workspace_records] PRIMARY KEY ([workspace_id], [storage_key]),
    CONSTRAINT [CK_workspace_records_json] CHECK (json_value IS NULL OR ISJSON(json_value, VALUE) = 1)
);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261207112114_PersistWorkspace', N'10.0.14');

COMMIT;
GO

