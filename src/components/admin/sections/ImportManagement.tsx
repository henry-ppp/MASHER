import { AcademicCSVImport } from '@/components/admin/AcademicCSVImport';
import { UserCSVImport } from '@/components/admin/UserCSVImport';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { useEffect, useState } from 'react';

export function ImportManagement() {
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);

  // Get current user roles
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setUserRoles(user.roles || []);
  }, []);

  const getRoleBasedColors = () => {
    if (userRoles.includes('super_admin')) {
      return {
        gradient: 'from-purple-500 to-purple-600',
        text: 'text-purple-600'
      };
    } else if (userRoles.includes('admin')) {
      return {
        gradient: 'from-pink-500 to-pink-600',
        text: 'text-pink-600'
      };
    } else if (userRoles.includes('ta_scheduler')) {
      return {
        gradient: 'from-orange-500 to-orange-600',
        text: 'text-orange-600'
      };
    } else {
      return {
        gradient: 'from-blue-500 to-blue-600',
        text: 'text-blue-600'
      };
    }
  };

  const roleColors = getRoleBasedColors();

  return (
    <div>
      <Accordion 
        defaultExpanded={false} 
        expanded={isExpanded}
        onChange={(event, expanded) => setIsExpanded(expanded)}
        sx={{ boxShadow: 'none', border: 'none', backgroundColor: 'transparent', marginLeft: '-16px' }}
      >
        <AccordionSummary
          expandIcon={<ArrowDropDownIcon sx={{ color: roleColors.text.replace('text-', '').includes('purple') ? '#7c3aed' : roleColors.text.replace('text-', '').includes('pink') ? '#ec4899' : roleColors.text.replace('text-', '').includes('orange') ? '#f97316' : '#3b82f6' }} />}
          aria-controls="import-content"
          id="import-header"
          sx={{
            backgroundColor: 'transparent',
            borderRadius: '0',
            padding: '8px 16px',
            '&:hover': { backgroundColor: 'transparent' },
            '& .MuiAccordionSummary-content': {
              margin: '0',
              alignItems: 'flex-start',
              gap: '12px',
              paddingLeft: '0'
            }
          }}
        >
          <div className="h-10 w-1 bg-gradient-to-b from-pink-600 to-purple-600 rounded-full"></div>
          <div className="flex flex-col">
            <div className="flex items-center gap-4">
              <Typography component="div" sx={{ fontWeight: 'bold', fontSize: '1.5rem', color: 'black' }}>
                Import Management
              </Typography>
              <span className="text-gray-400">|</span>
              <Typography component="div" sx={{ fontSize: '0.875rem', color: '#6b7280', opacity: 0.8 }}>
                Import academic data and users via CSV files
              </Typography>
            </div>
          </div>
        </AccordionSummary>
        
        <AccordionDetails sx={{ padding: '0', backgroundColor: 'transparent' }}>
          <div className="space-y-6 mt-6">
            <Tabs defaultValue="academic">
              <TabsList>
                <TabsTrigger value="academic">Academic Data</TabsTrigger>
                <TabsTrigger value="users">Users</TabsTrigger>
              </TabsList>
              <TabsContent value="academic">
                <AcademicCSVImport />
              </TabsContent>
              <TabsContent value="users">
                <UserCSVImport />
              </TabsContent>
            </Tabs>
          </div>
        </AccordionDetails>
      </Accordion>
    </div>
  );
} 