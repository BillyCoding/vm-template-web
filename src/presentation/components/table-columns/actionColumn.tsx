import { TableColumn, TableModalTypes } from '@/core/types/table';
import { findPermission, PERMISSIONS } from '@/presentation/utils/find-permission';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/tooltip';
import { cn } from '@/shared/utils';
import { Archive, ArchiveRestore, ClipboardClock, Edit2, Trash2 } from 'lucide-react';

interface CustomOption {
  tooltip: string;
  icon: any;
  modalType: string;
  className?: string;
}

type Params = {
  t: (key: string, opts?: any) => string;
  setModal: (type: TableModalTypes) => void;
  setData: (data: any) => void;
  customOptions?: CustomOption[];
  width?: string;
};

export const createActionColumn = ({
  t,
  setModal,
  setData,
  customOptions,
  width = '30%',
}: Params): TableColumn<any> => {
  return {
    key: '',
    title: '',
    width: width,
    align: 'center',
    skeletonClassname: 'w-28 h-7',
    render: (_, row) => {
      const deleted = !!row.deleted;
      const active = !deleted && (!!row.ativo || !!row.status);

      return (
        <div className="text-zinc-400 flex gap-2 px-2 w-full justify-end items-center">
          {active && (
            <Tooltip>
              <TooltipTrigger>
                <div
                  onClick={() => {
                    setModal('EDIT');
                    setData(row);
                  }}
                  className="cursor-pointer p-2 rounded-full hover:bg-blue-100 w-fit hover:text-blue-600 dark:hover:bg-blue-950 transition-all"
                >
                  <Edit2 size={16} />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t('common.edit')}</p>
              </TooltipContent>
            </Tooltip>
          )}
          {findPermission(PERMISSIONS.DELETE_PERMANENT) && !active && !row.deleted && (
            <Tooltip>
              <TooltipTrigger>
                <div
                  onClick={() => {
                    setModal('DELETE');
                    setData(row);
                  }}
                  className="cursor-pointer p-2 rounded-full hover:bg-red-100 w-fit hover:text-red-600 dark:hover:bg-red-950 transition-all"
                >
                  <Trash2 size={16} />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t('common.delete-permanent')}</p>
              </TooltipContent>
            </Tooltip>
          )}
          <Tooltip>
            <TooltipTrigger>
              <div
                onClick={() => {
                  setModal('AUDIT');
                  setData(row);
                }}
                className="cursor-pointer p-2 rounded-full hover:bg-teal-100 w-fit hover:text-teal-600 dark:hover:bg-teal-950 transition-all"
              >
                <ClipboardClock size={16} />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('common.audit')}</p>
            </TooltipContent>
          </Tooltip>
          {!deleted && (
            <Tooltip>
              <TooltipTrigger>
                <div
                  onClick={() => {
                    setModal(active ? 'INACTIVE' : 'REACTIVATE');
                    setData(row);
                  }}
                  className="cursor-pointer p-2 rounded-full hover:bg-red-100 w-fit hover:text-red-600 dark:hover:bg-red-950 transition-all"
                >
                  {active ? <Archive size={16} /> : <ArchiveRestore size={16} />}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t(active ? 'common.buttons.inactivate' : 'common.buttons.reactivate')}</p>
              </TooltipContent>
            </Tooltip>
          )}

          {!deleted &&
            customOptions &&
            customOptions.map((item, index) => (
              <Tooltip key={index}>
                <TooltipTrigger>
                  <div
                    onClick={() => {
                      setModal(item.modalType as any);
                      setData(row);
                    }}
                    className={cn(
                      'cursor-pointer p-2 rounded-full hover:bg-sky-100 w-fit hover:text-sky-600 dark:hover:bg-sky-950 transition-all',
                      item.className,
                    )}
                  >
                    <item.icon size={16} />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{t(item.tooltip)}</p>
                </TooltipContent>
              </Tooltip>
            ))}
        </div>
      );
    },
  };
};
