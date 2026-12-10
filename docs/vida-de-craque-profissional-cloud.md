# Vida de Craque Profissional: conta e save na nuvem

## Como funciona
- E-mail/senha e confirmação pelo Firebase Auth que o site já configura. O próprio modo Profissional oferece cadastro, acesso, reenvio da confirmação e recuperação; não depende do perfil do portal. Os links voltam a **/vida-de-craque/?modo=profissional**. Não gravar senhas nem adicionar credenciais de serviço ao bundle; a configuração Web pública não concede acesso privado.
- Um documento privado **professionalCareers/{uid}** por UID verificado, distinto de playerProfiles e do save do navegador. Não há lista pública, importação ou merge automático com convidado, cache de partida offline ou compartilhamento entre contas. Só exibir uma jogada como salva depois de o servidor confirmar.
- Não há limite diário nem espera entre decisões. Cada gravação usa transação e exige a revisão anterior exata. Em dois aparelhos, quem gravar primeiro vence; o outro recebe conflito e carrega a cópia mais recente.
- A remoção do progresso exige nova senha. Apaga a carreira armazenada, não a conta nem os saves do navegador. O documento guarda apenas revisão e carimbo de gravação, sem o histórico do atleta, para impedir que outra aba sobrescreva a exclusão.
- O motor roda no cliente; as regras protegem identidade, estado e revisão, mas não validam resultados de cada escolha como uma simulação competitiva. Não utilize esse save para ranking com prêmios, dinheiro ou resultados verificáveis.
- Usa somente Auth por e-mail/senha e Firestore Lite (sem Cloud Functions, servidor pago ou SMS). Há [franquia gratuita conforme os limites e o plano do projeto](https://firebase.google.com/docs/firestore/pricing). Não habilite cobrança sem solicitação; se a franquia não for suficiente, pare para avaliar. O config público no workflow não comprova que serviços ou plano estejam habilitados.

## Validação local, sem serviços reais

Instale dependências com npm ci e use Node 22+. Para o emulador recente, instale Java 21 e o Firebase CLI conforme a [documentação oficial](https://firebase.google.com/docs/emulator-suite/install_and_configure). Nenhuma conta real deve ser usada no emulador.

    node --experimental-strip-types --test scripts/vida-professional-save.test.mjs
    firebase emulators:exec --project demo-joga-no-clique --only auth,firestore 'node scripts/professional-account-emulator.mjs'

Para verificar no navegador, rode os mesmos emuladores, inicie **VITE_FIREBASE_EMULATOR=true npm run dev** e visite **http://localhost:5173/vida-de-craque/?modo=profissional**. Use e-mail sintético e o link do Auth Emulator local para confirmar. Confira save separado, reentrada e várias decisões seguidas, inclusive em duas janelas. Não use arquivo de ambiente com configuração real na sessão do emulador.

## Habilitar produção (apenas após autorização do dono)

1. Audite no projeto Firebase correto: provedor e-mail/senha, domínios autorizados incluindo joganoclique.top, modelos de confirmação e recuperação, banco Firestore e plano. Não altere plano, habilite cobrança ou copie identificadores privados. As regras de playerProfiles são preservadas; verifique se a configuração implantada corresponde ao repositório.
2. Confirme a suíte no emulador. Somente após autorização implante as regras Firestore no projeto correto, nunca no projeto demo. Se a implantação não puder ser verificada, deixe a opção desabilitada.
3. Depois de validar regras, abra a revisão de ativação: substitua o bloqueio explícito `false` no workflow GitHub Pages pela variável de repositório **JNC_PROFESSIONAL_CLOUD_ENABLED**, configure-a como `true` e publique. Com flag ausente ou falsa, o modo não acessa os serviços de conta/save. Para interromper novas sessões sem excluir dados, volte a flag para false e publique. Não afrouxe as regras para contornar uma falha.
4. Confira a rota e a interface em desktop/celular. Testes com conta real de produção precisam de autorização e limpeza separadas; a suíte sintética não certifica a conta real.
