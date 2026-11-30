import { useState } from 'react';
import { ApiError } from '../../api/client.js';
import { ownersApi, phonesApi } from '../../api/petzin.js';
import { ErrorSummary } from '../../components/Alert.jsx';
import AsyncContent from '../../components/AsyncContent.jsx';
import Button from '../../components/Button.jsx';
import CompactList from '../../components/CompactList.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Pagination from '../../components/Pagination.jsx';
import SearchBox from '../../components/SearchBox.jsx';
import { useAsyncAction } from '../../hooks/useAsyncAction.js';
import { useConfirm } from '../../hooks/useConfirm.js';
import { usePagedList } from '../../hooks/usePagedList.js';
import { useResource } from '../../hooks/useResource.js';
import { formatCpf, formatPhone } from '../../utils/format.js';
import OwnerForm from './OwnerForm.jsx';

async function removeOwner(owner, confirm) {
  if (owner.pets.length > 0) {
    throw new ApiError(409, `${owner.name_owner} tem pets cadastrados. Exclua os pets antes de excluir o dono.`);
  }
  const confirmed = await confirm({
    title: 'Excluir dono?',
    message: `${owner.name_owner} e os telefones dele serão excluídos. Esta ação não pode ser desfeita.`,
    confirmLabel: 'Excluir',
    variant: 'danger',
  });
  if (!confirmed) return false;

  await Promise.all(owner.phones.map((phone) => phonesApi.remove(phone.id)));
  await ownersApi.remove(owner.id);

  return true;
}

const ownerSearchText = (owner) =>
  [
    owner.name_owner,
    owner.cpf,
    formatCpf(owner.cpf),
    ...owner.phones.flatMap((phone) => [phone.phone_number, formatPhone(phone.phone_number)]),
  ].join(' ');

export default function OwnersPage() {
  const owners = useResource(ownersApi.list);
  const [editing, setEditing] = useState(null);
  const confirm = useConfirm();
  const removal = useAsyncAction((owner) => removeOwner(owner, confirm));

  const list = owners.data ?? [];
  const paged = usePagedList(list, ownerSearchText);

  let emptyMessage = null;
  if (list.length === 0) emptyMessage = 'Nenhum dono cadastrado.';
  else if (paged.totalItems === 0) emptyMessage = 'Nenhum dono encontrado para a busca.';

  function openForm(owner) {
    removal.reset();
    setEditing({ owner });
  }

  function handleSaved() {
    setEditing(null);
    owners.reload();
  }

  async function handleRemove(owner) {
    const { ok, value } = await removal.run(owner);
    if (ok && value) owners.reload();
  }

  return (
    <>
      <PageHeader title="Donos" action={<Button onClick={() => openForm(null)}>Novo dono</Button>} />

      {editing && (
        <OwnerForm
          key={editing.owner?.id ?? 'new'}
          owner={editing.owner}
          onSaved={handleSaved}
          onCancel={() => setEditing(null)}
        />
      )}

      <ErrorSummary error={removal.error} />

      <AsyncContent loading={owners.loading} error={owners.error}>
        {list.length > 0 && (
          <div className="toolbar">
            <SearchBox value={paged.query} onChange={paged.setQuery} placeholder="Buscar por nome, CPF ou telefone" />
          </div>
        )}

        {emptyMessage ? (
          <p className="muted">{emptyMessage}</p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>CPF</th>
                    <th>Telefones</th>
                    <th>Pets</th>
                    <th aria-label="Ações" />
                  </tr>
                </thead>
                <tbody>
                  {paged.pageItems.map((owner) => (
                    <tr key={owner.id}>
                      <td>{owner.name_owner}</td>
                      <td>{formatCpf(owner.cpf)}</td>
                      <td>
                        <CompactList items={owner.phones.map((phone) => formatPhone(phone.phone_number))} visible={1} />
                      </td>
                      <td>
                        <CompactList items={owner.pets.map((pet) => pet.name_pet)} visible={2} />
                      </td>
                      <td>
                        <div className="actions">
                          <Button variant="secondary" className="btn--small" onClick={() => openForm(owner)}>
                            Editar
                          </Button>
                          <Button
                            variant="danger"
                            className="btn--small"
                            pending={removal.pending}
                            onClick={() => handleRemove(owner)}
                          >
                            Excluir
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={paged.page}
              totalPages={paged.totalPages}
              totalItems={paged.totalItems}
              onPageChange={paged.setPage}
            />
          </>
        )}
      </AsyncContent>
    </>
  );
}
