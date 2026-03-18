import { useState, useEffect, useCallback, useRef } from 'react';
import {
  TextField,
  InputAdornment,
  Popper,
  Paper,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Typography,
  Box,
  ClickAwayListener,
  Chip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PeopleIcon from '@mui/icons-material/People';
import EventIcon from '@mui/icons-material/Event';
import { useNavigate } from 'react-router-dom';
import { globalSearch } from '../../api/search';
import { SearchResult, EntityType } from '../../types';

const entityIcons: Record<EntityType, React.ReactNode> = {
  [EntityType.Lead]: <PersonIcon fontSize="small" />,
  [EntityType.Contact]: <PeopleIcon fontSize="small" />,
  [EntityType.Account]: <BusinessIcon fontSize="small" />,
  [EntityType.Opportunity]: <TrendingUpIcon fontSize="small" />,
  [EntityType.Activity]: <EventIcon fontSize="small" />,
};

const entityPaths: Record<EntityType, string> = {
  [EntityType.Lead]: '/leads',
  [EntityType.Contact]: '/contacts',
  [EntityType.Account]: '/accounts',
  [EntityType.Opportunity]: '/opportunities',
  [EntityType.Activity]: '/leads', // fallback
};

function SearchBar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const search = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    try {
      const res = await globalSearch(q);
      setResults(res.data);
      setOpen(res.data.length > 0);
    } catch {
      setResults([]);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, search]);

  const handleSelect = (result: SearchResult) => {
    const path = entityPaths[result.entityType];
    navigate(`${path}/${result.entityId}`);
    setQuery('');
    setOpen(false);
  };

  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <Box ref={anchorRef}>
        <TextField
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search leads, contacts, accounts..."
          size="small"
          fullWidth
          onFocus={() => {
            if (results.length > 0) setOpen(true);
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: 'background.paper',
              borderRadius: 2,
            },
          }}
        />
        <Popper
          open={open}
          anchorEl={anchorRef.current}
          placement="bottom-start"
          sx={{ zIndex: 1300, width: anchorRef.current?.offsetWidth || 400 }}
        >
          <Paper elevation={8} sx={{ mt: 0.5, maxHeight: 400, overflow: 'auto', borderRadius: 2 }}>
            <List dense>
              {results.map((result) => (
                <ListItemButton key={`${result.entityType}-${result.entityId}`} onClick={() => handleSelect(result)}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    {entityIcons[result.entityType]}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2">{result.title}</Typography>
                        <Chip
                          label={result.entityType}
                          size="small"
                          sx={{ height: 18, fontSize: '0.65rem' }}
                        />
                      </Box>
                    }
                    secondary={result.subtitle}
                  />
                </ListItemButton>
              ))}
            </List>
          </Paper>
        </Popper>
      </Box>
    </ClickAwayListener>
  );
}

export default SearchBar;
