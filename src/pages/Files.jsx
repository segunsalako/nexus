// ============================================================================
// NEXUS CRM/ERP - FILES PAGE
// Document and file management with folders
// ============================================================================

import React, { useState, useMemo, useCallback } from 'react';
import { useQuery, useModal, useToast, useMutation } from '../hooks';
import { filesService } from '../services/api';
import { 
  Icon, Button, Card, CardHeader, CardBody, Badge, Avatar,
  Spinner, EmptyState, Modal, Input, Select
} from '../components/ui';

const FilesPage = () => {
  const toast = useToast();
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [currentFolder, setCurrentFolder] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const uploadModal = useModal();
  const folderModal = useModal();

  const { data, loading, refetch } = useQuery(
    () => filesService.list({ folder_id: currentFolder?.id }),
    [currentFolder]
  );
  const items = data?.data || getMockFiles(currentFolder?.id);

  // Breadcrumb path
  const breadcrumbs = useMemo(() => {
    const path = [{ id: null, name: 'My Files' }];
    if (currentFolder) {
      path.push(currentFolder);
    }
    return path;
  }, [currentFolder]);

  // Sort items
  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      // Folders first
      if (a.type === 'folder' && b.type !== 'folder') return -1;
      if (b.type === 'folder' && a.type !== 'folder') return 1;
      
      let comparison = 0;
      if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'modified') {
        comparison = new Date(b.modified_at || b.created_at) - new Date(a.modified_at || a.created_at);
      } else if (sortBy === 'size') {
        comparison = (a.size || 0) - (b.size || 0);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [items, sortBy, sortOrder]);

  // Handle file upload
  const handleUpload = useCallback(async (files) => {
    toast.info(`Uploading ${files.length} file(s)...`);
    try {
      // Mock upload
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success('Files uploaded successfully');
      refetch();
    } catch (err) {
      toast.error('Upload failed');
    }
  }, [toast, refetch]);

  // Handle file drop
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleUpload(files);
    }
  }, [handleUpload]);

  // Delete files
  const deleteFiles = useMutation(
    async () => {
      // Mock delete
      await new Promise(resolve => setTimeout(resolve, 500));
    },
    {
      onSuccess: () => {
        toast.success(`${selectedFiles.length} item(s) deleted`);
        setSelectedFiles([]);
        refetch();
      }
    }
  );

  // Toggle file selection
  const toggleSelect = (file) => {
    if (selectedFiles.includes(file.id)) {
      setSelectedFiles(selectedFiles.filter(id => id !== file.id));
    } else {
      setSelectedFiles([...selectedFiles, file.id]);
    }
  };

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <div className="page-header">
        <div>
          <h1><Icon name="folder" /> Files</h1>
          <p>Manage your documents and files</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={() => folderModal.open()}>
            <Icon name="folderPlus" /> New Folder
          </Button>
          <Button onClick={() => uploadModal.open()}>
            <Icon name="upload" /> Upload
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <Card style={{ marginBottom: '1rem' }}>
        <CardBody style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          padding: '0.75rem 1rem',
        }}>
          {/* Breadcrumbs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {breadcrumbs.map((crumb, i) => (
              <React.Fragment key={crumb.id || 'root'}>
                {i > 0 && <Icon name="chevronRight" size={14} style={{ color: 'var(--text-muted)' }} />}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentFolder(crumb.id ? crumb : null)}
                  style={{ fontWeight: i === breadcrumbs.length - 1 ? 600 : 400 }}
                >
                  {i === 0 && <Icon name="home" size={14} />}
                  {crumb.name}
                </Button>
              </React.Fragment>
            ))}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {selectedFiles.length > 0 && (
              <>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  {selectedFiles.length} selected
                </span>
                <Button variant="secondary" size="sm">
                  <Icon name="download" size={14} /> Download
                </Button>
                <Button variant="danger" size="sm" onClick={() => deleteFiles.mutate()}>
                  <Icon name="trash" size={14} /> Delete
                </Button>
                <div style={{ width: 1, height: 20, background: 'var(--border-color)', margin: '0 0.5rem' }} />
              </>
            )}
            
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              options={[
                { value: 'name', label: 'Name' },
                { value: 'modified', label: 'Modified' },
                { value: 'size', label: 'Size' },
              ]}
              style={{ width: 120 }}
            />

            <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
              <Button 
                variant={viewMode === 'grid' ? 'primary' : 'ghost'} 
                size="sm"
                onClick={() => setViewMode('grid')}
                style={{ borderRadius: 'var(--radius-lg) 0 0 var(--radius-lg)', border: 'none' }}
              >
                <Icon name="grid" size={16} />
              </Button>
              <Button 
                variant={viewMode === 'list' ? 'primary' : 'ghost'} 
                size="sm"
                onClick={() => setViewMode('list')}
                style={{ borderRadius: '0 var(--radius-lg) var(--radius-lg) 0', border: 'none' }}
              >
                <Icon name="menu" size={16} />
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Content */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <Spinner />
        </div>
      ) : sortedItems.length === 0 ? (
        <EmptyState
          icon="folder"
          title="No files yet"
          description="Upload files or create a folder to get started"
          action={
            <Button onClick={() => uploadModal.open()}>
              <Icon name="upload" /> Upload Files
            </Button>
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid-6" style={{ gap: '1rem' }}>
          {sortedItems.map((item) => (
            <FileGridItem
              key={item.id}
              item={item}
              isSelected={selectedFiles.includes(item.id)}
              onSelect={() => toggleSelect(item)}
              onOpen={() => item.type === 'folder' ? setCurrentFolder(item) : null}
            />
          ))}
        </div>
      ) : (
        <Card>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 40 }}></th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Modified</th>
                  <th>Owner</th>
                </tr>
              </thead>
              <tbody>
                {sortedItems.map((item) => (
                  <FileListItem
                    key={item.id}
                    item={item}
                    isSelected={selectedFiles.includes(item.id)}
                    onSelect={() => toggleSelect(item)}
                    onOpen={() => item.type === 'folder' ? setCurrentFolder(item) : null}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={uploadModal.isOpen}
        onClose={uploadModal.close}
        title="Upload Files"
      >
        <UploadDropzone
          onUpload={(files) => {
            handleUpload(files);
            uploadModal.close();
          }}
          onCancel={uploadModal.close}
        />
      </Modal>

      {/* New Folder Modal */}
      <Modal
        isOpen={folderModal.isOpen}
        onClose={folderModal.close}
        title="New Folder"
      >
        <NewFolderForm
          onSave={async (name) => {
            toast.success(`Folder "${name}" created`);
            folderModal.close();
            refetch();
          }}
          onCancel={folderModal.close}
        />
      </Modal>
    </div>
  );
};

// ============================================================================
// FILE GRID ITEM
// ============================================================================

const FileGridItem = ({ item, isSelected, onSelect, onOpen }) => (
  <div
    onClick={onSelect}
    onDoubleClick={onOpen}
    style={{
      padding: '1rem',
      background: isSelected ? 'var(--primary-light)' : 'var(--bg-primary)',
      border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}`,
      borderRadius: 'var(--radius-lg)',
      cursor: 'pointer',
      textAlign: 'center',
      transition: 'all 0.15s',
    }}
  >
    <div style={{
      width: 64,
      height: 64,
      margin: '0 auto 0.75rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <Icon 
        name={getFileIcon(item)} 
        size={item.type === 'folder' ? 48 : 40} 
        style={{ color: getFileColor(item) }} 
      />
    </div>
    <div style={{ 
      fontSize: '0.8125rem', 
      fontWeight: 500,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    }}>
      {item.name}
    </div>
    {item.type !== 'folder' && (
      <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
        {formatFileSize(item.size)}
      </div>
    )}
  </div>
);

// ============================================================================
// FILE LIST ITEM
// ============================================================================

const FileListItem = ({ item, isSelected, onSelect, onOpen }) => (
  <tr 
    onClick={onSelect}
    onDoubleClick={onOpen}
    style={{ 
      cursor: 'pointer',
      background: isSelected ? 'var(--primary-light)' : undefined,
    }}
  >
    <td>
      <input
        type="checkbox"
        checked={isSelected}
        onChange={onSelect}
        onClick={(e) => e.stopPropagation()}
      />
    </td>
    <td>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Icon name={getFileIcon(item)} style={{ color: getFileColor(item) }} />
        <span style={{ fontWeight: 500 }}>{item.name}</span>
      </div>
    </td>
    <td style={{ color: 'var(--text-muted)' }}>
      {item.type === 'folder' ? 'Folder' : getFileTypeName(item.mime_type || item.extension)}
    </td>
    <td style={{ color: 'var(--text-muted)' }}>
      {item.type === 'folder' ? '—' : formatFileSize(item.size)}
    </td>
    <td style={{ color: 'var(--text-muted)' }}>
      {formatDate(item.modified_at || item.created_at)}
    </td>
    <td>
      <Avatar name={item.owner || 'Admin'} size="sm" />
    </td>
  </tr>
);

// ============================================================================
// UPLOAD DROPZONE
// ============================================================================

const UploadDropzone = ({ onUpload, onCancel }) => {
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFiles(Array.from(e.target.files));
    }
  };

  return (
    <div>
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragActive ? 'var(--primary)' : 'var(--border-color)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: '3rem',
          textAlign: 'center',
          background: dragActive ? 'var(--primary-light)' : 'var(--bg-secondary)',
          transition: 'all 0.15s',
        }}
      >
        <Icon name="upload" size={48} style={{ marginBottom: '1rem', color: 'var(--text-muted)' }} />
        <p style={{ marginBottom: '1rem' }}>Drag and drop files here, or</p>
        <Button variant="secondary">
          <label style={{ cursor: 'pointer' }}>
            Browse Files
            <input type="file" multiple hidden onChange={handleChange} />
          </label>
        </Button>
      </div>

      {files.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <h4 style={{ marginBottom: '0.5rem' }}>Selected Files ({files.length})</h4>
          <div style={{ maxHeight: 200, overflow: 'auto' }}>
            {files.map((file, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.5rem',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '0.25rem',
              }}>
                <Icon name="file" size={16} />
                <span style={{ flex: 1, fontSize: '0.875rem' }}>{file.name}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {formatFileSize(file.size)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onUpload(files)} disabled={files.length === 0}>
          <Icon name="upload" size={14} /> Upload {files.length > 0 ? `(${files.length})` : ''}
        </Button>
      </div>
    </div>
  );
};

// ============================================================================
// NEW FOLDER FORM
// ============================================================================

const NewFolderForm = ({ onSave, onCancel }) => {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(name);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        label="Folder Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="New Folder"
        autoFocus
        required
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving} disabled={!name.trim()}>
          Create Folder
        </Button>
      </div>
    </form>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getMockFiles(folderId) {
  if (folderId) {
    return [
      { id: 101, name: 'Report Q1.pdf', type: 'file', extension: 'pdf', size: 2456789, modified_at: '2024-01-28', owner: 'Admin' },
      { id: 102, name: 'Report Q2.pdf', type: 'file', extension: 'pdf', size: 3123456, modified_at: '2024-01-29', owner: 'Admin' },
      { id: 103, name: 'Summary.docx', type: 'file', extension: 'docx', size: 456789, modified_at: '2024-01-30', owner: 'Admin' },
    ];
  }
  return [
    { id: 1, name: 'Documents', type: 'folder', modified_at: '2024-01-28' },
    { id: 2, name: 'Images', type: 'folder', modified_at: '2024-01-25' },
    { id: 3, name: 'Reports', type: 'folder', modified_at: '2024-01-30' },
    { id: 4, name: 'Project Proposal.pdf', type: 'file', extension: 'pdf', size: 1234567, modified_at: '2024-01-28', owner: 'John Smith' },
    { id: 5, name: 'Budget 2024.xlsx', type: 'file', extension: 'xlsx', size: 567890, modified_at: '2024-01-27', owner: 'Sarah J' },
    { id: 6, name: 'Presentation.pptx', type: 'file', extension: 'pptx', size: 4567890, modified_at: '2024-01-26', owner: 'Admin' },
    { id: 7, name: 'Logo.png', type: 'file', extension: 'png', size: 234567, modified_at: '2024-01-20', owner: 'Design' },
    { id: 8, name: 'Notes.txt', type: 'file', extension: 'txt', size: 12345, modified_at: '2024-01-29', owner: 'Admin' },
  ];
}

function getFileIcon(item) {
  if (item.type === 'folder') return 'folder';
  
  const ext = item.extension || (item.name?.split('.').pop() || '').toLowerCase();
  const icons = {
    pdf: 'fileText',
    doc: 'fileText',
    docx: 'fileText',
    xls: 'file',
    xlsx: 'file',
    ppt: 'file',
    pptx: 'file',
    jpg: 'image',
    jpeg: 'image',
    png: 'image',
    gif: 'image',
    svg: 'image',
    mp4: 'video',
    mov: 'video',
    mp3: 'music',
    wav: 'music',
    zip: 'archive',
    rar: 'archive',
    txt: 'fileText',
    csv: 'file',
  };
  return icons[ext] || 'file';
}

function getFileColor(item) {
  if (item.type === 'folder') return '#f59e0b';
  
  const ext = item.extension || (item.name?.split('.').pop() || '').toLowerCase();
  const colors = {
    pdf: '#ef4444',
    doc: '#3b82f6',
    docx: '#3b82f6',
    xls: '#10b981',
    xlsx: '#10b981',
    ppt: '#f97316',
    pptx: '#f97316',
    jpg: '#8b5cf6',
    jpeg: '#8b5cf6',
    png: '#8b5cf6',
    gif: '#8b5cf6',
  };
  return colors[ext] || '#6b7280';
}

function getFileTypeName(mimeOrExt) {
  const types = {
    pdf: 'PDF Document',
    doc: 'Word Document',
    docx: 'Word Document',
    xls: 'Excel Spreadsheet',
    xlsx: 'Excel Spreadsheet',
    ppt: 'PowerPoint',
    pptx: 'PowerPoint',
    jpg: 'JPEG Image',
    jpeg: 'JPEG Image',
    png: 'PNG Image',
    gif: 'GIF Image',
    txt: 'Text File',
    csv: 'CSV File',
  };
  return types[mimeOrExt] || 'File';
}

function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  while (bytes >= 1024 && i < units.length - 1) {
    bytes /= 1024;
    i++;
  }
  return `${bytes.toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default FilesPage;
