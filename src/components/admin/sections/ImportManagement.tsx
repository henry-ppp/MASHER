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
        bg: 'bg-purple-50',
        text: 'text-purple-600'
      };
    } else if (userRoles.includes('admin')) {
      return {
        bg: 'bg-pink-50',
        text: 'text-pink-600'
      };
    } else if (userRoles.includes('ta_scheduler')) {
      return {
        bg: 'bg-orange-50',
        text: 'text-orange-600'
      };
    } else {
      return {
        bg: 'bg-blue-50',
        text: 'text-blue-600'
      };
    }
  };

  const roleColors = getRoleBasedColors();

  return (
    <div>
      <Accordion 
        defaultExpanded={true} 
        expanded={isExpanded}
        onChange={(event, expanded) => setIsExpanded(expanded)}
        sx={{ 
          boxShadow: 'none', 
          border: 'none', 
          backgroundColor: isExpanded ? 'transparent' : 'rgba(0,0,0,0.02)', 
          marginLeft: '-16px',
          borderRadius: isExpanded ? '0' : '8px',
          overflow: 'hidden'
        }}
        className={!isExpanded ? roleColors.bg : ''}
      >
        <AccordionSummary
          expandIcon={<ArrowDropDownIcon sx={{ color: '#1f2937' }} />}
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
          {isExpanded && <div className={roleColors.bg + " absolute inset-0 rounded-t-lg"}></div>}
          <div className="relative z-10 flex items-start">
            <div className="flex flex-col">
              <div className="flex items-center gap-4">
                <Typography component="div" sx={{ fontWeight: 'bold', fontSize: '1.5rem', color: '#1f2937' }}>
                  Import Management
                </Typography>
                <span className="text-gray-400">|</span>
                <Typography component="div" sx={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  Import academic data and users via CSV files
                </Typography>
              </div>
            </div>
          </div>
        </AccordionSummary>
        
        <AccordionDetails sx={{ padding: '0', backgroundColor: 'white' }}>
          <div className="space-y-6 p-6 rounded-b-lg">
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