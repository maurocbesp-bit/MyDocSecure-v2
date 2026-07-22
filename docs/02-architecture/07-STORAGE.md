# Storage — MyDocSecure

## Serviço

Storage compatível com S3 ou serviço gerenciado (AWS S3, Cloudflare R2, Vercel Blob, MinIO, Supabase Storage).

A escolha recomendada é **Supabase Storage** para manter auth, banco e storage no mesmo ecossistema.

## Estrutura de Pastas

```
/companyId/
  /clientId/
    /caseId/
      documento.pdf
```

Exemplo:

```
/empresa_123/
  /cliente_45/
    /caso_7/
      contrato.pdf
```

## Regras

- Um bucket/prefixo compartilhado, não um bucket por empresa.
- Nomes originais preservados apenas nos metadados.
- Arquivos armazenados com UUID ou hash como nome físico.
- Acesso apenas via URLs pré-assinadas com curta duração.

## Upload

1. Cliente ou usuário solicita upload.
2. Backend gera URL pré-assinada.
3. Arquivo é enviado diretamente ao storage.
4. Backend registra metadados no banco.

## Download

1. Usuário/cliente solicita download.
2. Backend verifica permissão.
3. Backend gera URL pré-assinada temporária.
4. Usuário baixa o arquivo.

## Tipos e Tamanhos

- Definidos por plano/empresa.
- Validação de MIME type e extensão.
- Limite padrão: 10 MB no plano Básico.

## Criptografia

- **Em repouso:** criptografia AES-256 automática no storage.
- **Em trânsito:** TLS 1.3 para todos os uploads/downloads.
- A criptografia é transparente para o usuário final.
- Chaves gerenciadas pelo provedor de storage ou por KMS.

## Segurança

- Buckets privados por padrão.
- URLs pré-assinadas com expiração curta.
- Versionamento ativado.
- Política de retenção configurada.
- Políticas RLS no storage vinculadas a `company_id`.

## Backup

- Versionamento no bucket.
- Backup periódico em storage secundário.
- Política de retenção para exclusões.
