# Documentos — MyDocSecure

## Conceito

Um documento é um arquivo digital enviado por um cliente ou anexado por um usuário interno, associado a um caso específico.

## Ciclo de Vida

1. **Solicitado** — documento listado em um caso, aguardando envio.
2. **Enviado** — cliente fez upload.
3. **Em Revisão** — equipe está analisando.
4. **Aprovado** — documento aceito.
5. **Rejeitado** — documento não atende aos requisitos.
6. **Arquivado** — mantido para histórico.

## Metadados

- `id`
- `companyId`
- `caseId`
- `clientId`
- `originalName`
- `storagePath`
- `mimeType`
- `size`
- `status`
- `uploadedAt`
- `uploadedBy`
- `version`

## Organização no Storage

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

## Criptografia

- Todos os documentos são cifrados automaticamente em repouso (at-rest) e em trânsito (TLS 1.3).
- A criptografia é **transparente**: o usuário não precisa fazer nada.
- Chaves gerenciadas pelo provedor de storage ou por serviço de KMS.

## Regras

- O nome original do arquivo é preservado nos metadados, não no storage.
- **Cada alteração gera uma nova versão. Nunca se sobrescreve um documento anterior.**
- Documentos rejeitados devem conter uma justificativa.
- **Eliminação lógica por padrão** (`deletedAt`) — o documento fica invisível, mas preservado.
- **Eliminação física** só ocorre por processo administrativo excepcional (ex: cumprimento do GDPR/LGPD).
- Toda ação sobre documentos gera registro no audit trail.
- Download apenas via URL pré-assinada com curta duração.

## Permissões

- Cliente pode subir e visualizar seus próprios documentos.
- Funcionários acessam documentos dos casos atribuídos ou de toda a empresa, conforme permissão.
- Administradores têm acesso total dentro da empresa.

## Tipos Permitidos

- PDF
- Imagens (JPG, PNG)
- Documentos de Office (DOCX, XLSX)
- Outros conforme configuração da empresa

## Tamanho Máximo

Definido pelo plano da empresa (ex: 10 MB, 25 MB, 50 MB).
