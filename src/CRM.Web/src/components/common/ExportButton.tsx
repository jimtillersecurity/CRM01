import { Button } from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';

interface ExportButtonProps {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
}

function ExportButton({ onClick, label = 'Export', disabled = false }: ExportButtonProps) {
  return (
    <Button
      size="small"
      startIcon={<FileDownloadIcon />}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </Button>
  );
}

export default ExportButton;
