-- Correção do gerar_codigo_convite (achado na revisão de segurança do lokyuss, PR #9).
--
-- O byte 6 de um UUID v4 guarda a versão ("4"), então o 7º caractere do código só saía
-- de metade do alfabeto. Agora o código usa os bytes 0-5, 7 e 8, que são todos
-- aleatórios nos 5 bits usados (o byte 8 tem 2 bits fixos de "variante", mas eles ficam
-- fora dos 5 bits de baixo). Resultado: cada caractere sai de qualquer um dos 32.
--
-- "create or replace" mantém as permissões que a função já tinha (só o banco chama).

create or replace function public.gerar_codigo_convite()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alfabeto constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- 32 caracteres
  posicoes constant int[] := array[0, 1, 2, 3, 4, 5, 7, 8];     -- pula o byte 6 (versão)
  bytes bytea;
  codigo text;
  i int;
begin
  loop
    bytes := uuid_send(gen_random_uuid());
    codigo := '';
    foreach i in array posicoes loop
      codigo := codigo || substr(alfabeto, (get_byte(bytes, i) % 32) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.servidores where codigo_convite = codigo);
  end loop;
  return codigo;
end;
$$;
