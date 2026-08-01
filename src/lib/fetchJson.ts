// fetch() que nunca quebra com "Unexpected end of JSON input": trata resposta vazia,
// corpo que não é JSON válido e erros de rede com segurança.
// Em caso de erro HTTP (status fora de 200-299), lança um Error com a mensagem da API.
export async function fetchJson<T>(input: string, init?: RequestInit): Promise<T | null> {
  let res: Response;
  try {
    res = await fetch(input, init);
  } catch {
    return null; // falha de rede (sem conexão, servidor fora do ar, etc.)
  }

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null; // corpo veio vazio/cortado no meio (ex.: servidor reiniciando)
    }
  }

  if (!res.ok) {
    const message = (data as { error?: string } | null)?.error ?? `Erro ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}
