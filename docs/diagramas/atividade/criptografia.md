# Criptografia de segredos guardados no banco (`common/crypto.ts`)

Mostra `encrypt` e `decrypt` com AES-256-GCM, usados para guardar o refresh token do Google em `drive_connections` (Parte 06). O formato do texto cifrado é persistido no banco; por isso ele é um contrato e leva versão (`v1`), para uma troca futura de algoritmo não quebrar os registros antigos.

- **Cobre:** 3.3 (`ENCRYPTION_KEY`), 3.7 (tokens de terceiros criptografados com AES-256-GCM, teste de ida e volta), 7.2 (`crypto.ts`: ida e volta e falha com texto adulterado)
- **Parte:** criado na 01
- **Status:** IMPLEMENTADO (2026-12-05)

```mermaid
flowchart TD
    subgraph enc["Raia: encrypt(plainText, key)"]
        e0((Início)) --> eKey{"key tem 32 bytes?"}
        eKey -- "não" --> eKeyErr["throw new Error('Encryption key must have 32 bytes')"]
        eKeyErr --> eFimErro(((Fim com erro)))
        eKey -- "sim" --> eIv["iv = randomBytes(12)"]
        eIv --> eCipher["cipher = createCipheriv('aes-256-gcm', key, iv)"]
        eCipher --> eData["ciphertext = cipher.update(plainText, 'utf8') + cipher.final()"]
        eData --> eTag["tag = cipher.getAuthTag() (16 bytes)"]
        eTag --> eOut["return 'v1.' + iv + '.' + tag + '.' + ciphertext<br/>(cada parte em base64url)"]
        eOut --> eFim(((Fim)))
    end

    subgraph dec["Raia: decrypt(payload, key)"]
        d0((Início)) --> dKey{"key tem 32 bytes?"}
        dKey -- "não" --> dKeyErr["throw new Error('Encryption key must have 32 bytes')"]
        dKeyErr --> dFimErro(((Fim com erro)))
        dKey -- "sim" --> dSplit["partes = payload.split('.')"]
        dSplit --> dFormat{"4 partes, versão 'v1',<br/>iv com 12 bytes e tag com 16 bytes?"}
        dFormat -- "não" --> dBad["throw new Error('Invalid encrypted payload')"]
        dBad --> dFimErro
        dFormat -- "sim" --> dDecipher["decipher = createDecipheriv('aes-256-gcm', key, iv)<br/>decipher.setAuthTag(tag)"]
        dDecipher --> dAuth{"decipher.final() autentica?<br/>(texto, iv, tag e chave íntegros)"}
        dAuth -- "não" --> dBad
        dAuth -- "sim" --> dOut["return texto em utf8"]
        dOut --> dFim(((Fim)))
    end
```

## Contrato

| Item | Valor |
|---|---|
| Exports | `encrypt(plainText: string, key: Buffer): string` e `decrypt(payload: string, key: Buffer): string` |
| Algoritmo | AES-256-GCM, IV aleatório de 12 bytes por chamada, tag de autenticação de 16 bytes |
| Formato | `v1.<iv>.<tag>.<ciphertext>`, cada parte em base64url (o `ciphertext` pode ser vazio quando o texto é vazio) |
| Chave | `config.encryptionKey` (32 bytes, `atividade/configuracao.md`) |
| Erros | `Error` comum (não é `DomainError` nem `ExternalServiceError`): num service, cai no `INTERNAL` do `catch` padrão. A mensagem nunca inclui o texto, a chave ou o payload |
| Propriedade | cifrar duas vezes o mesmo texto gera payloads diferentes (IV aleatório) |
