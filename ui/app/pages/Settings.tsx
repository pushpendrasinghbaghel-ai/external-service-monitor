import React, { useState, useEffect } from 'react';
import { Page, TitleBar } from '@dynatrace/strato-components-preview/layouts';
import { Heading, Text } from '@dynatrace/strato-components/typography';
import { Flex } from '@dynatrace/strato-components/layouts';
import { Button } from '@dynatrace/strato-components/buttons';
import { ProgressCircle } from '@dynatrace/strato-components/content';
import { showToast } from '@dynatrace/strato-components-preview/notifications';
import { useAppSettings } from '../hooks/useExternalServices';
import type { AppSettings, MiddlewarePattern } from '../types';
import { useNavigate } from 'react-router-dom';
import { SettingIcon, NetworkIcon, ComponentIcon } from '@dynatrace/strato-icons';

export function Settings() {
  const navigate = useNavigate();
  const [settings, setSettings, loadingSettings] = useAppSettings();
  const [editedSettings, setEditedSettings] = useState<AppSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [newIpRange, setNewIpRange] = useState('');
  const [newDomain, setNewDomain] = useState('');
  const [newMiddlewareName, setNewMiddlewareName] = useState('');
  const [newMiddlewarePattern, setNewMiddlewarePattern] = useState('');

  // Update editedSettings when settings load
  useEffect(() => {
    setEditedSettings(settings);
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setSettings(editedSettings);
      showToast({
        title: 'Settings saved',
        message: 'Your preferences have been saved successfully',
        type: 'success'
      });
    } catch (error) {
      showToast({
        title: 'Save failed',
        message: 'Failed to save settings. Please try again.',
        type: 'critical'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    const defaultSettings: AppSettings = {
      internalIpRanges: ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'],
      internalDomains: ['*.internal.*', '*.local', 'localhost'],
      middlewarePatterns: [
        { id: '1', name: 'DataPower Gateway', serviceNamePattern: '*datapower*', type: 'API Gateway' },
        { id: '2', name: 'API Gateway', serviceNamePattern: '*gateway*', type: 'API Gateway' },
        { id: '3', name: 'ESB', serviceNamePattern: '*esb*', type: 'ESB' },
      ],
      excludedDomains: [],
    };
    setEditedSettings(defaultSettings);
    await setSettings(defaultSettings);
    showToast({
      title: 'Settings reset',
      message: 'Settings have been reset to defaults',
      type: 'info'
    });
  };

  const addIpRange = () => {
    if (newIpRange.trim()) {
      setEditedSettings({
        ...editedSettings,
        internalIpRanges: [...editedSettings.internalIpRanges, newIpRange.trim()],
      });
      setNewIpRange('');
    }
  };

  const removeIpRange = (ip: string) => {
    setEditedSettings({
      ...editedSettings,
      internalIpRanges: editedSettings.internalIpRanges.filter(i => i !== ip),
    });
  };

  const addDomain = () => {
    if (newDomain.trim()) {
      setEditedSettings({
        ...editedSettings,
        internalDomains: [...editedSettings.internalDomains, newDomain.trim()],
      });
      setNewDomain('');
    }
  };

  const removeDomain = (domain: string) => {
    setEditedSettings({
      ...editedSettings,
      internalDomains: editedSettings.internalDomains.filter(d => d !== domain),
    });
  };

  const addMiddleware = () => {
    if (newMiddlewareName.trim() && newMiddlewarePattern.trim()) {
      const newPattern: MiddlewarePattern = {
        id: Date.now().toString(),
        name: newMiddlewareName.trim(),
        serviceNamePattern: newMiddlewarePattern.trim(),
        type: 'Other',
      };
      setEditedSettings({
        ...editedSettings,
        middlewarePatterns: [...editedSettings.middlewarePatterns, newPattern],
      });
      setNewMiddlewareName('');
      setNewMiddlewarePattern('');
    }
  };

  const removeMiddleware = (id: string) => {
    setEditedSettings({
      ...editedSettings,
      middlewarePatterns: editedSettings.middlewarePatterns.filter(m => m.id !== id),
    });
  };

  return (
    <Page>
      <TitleBar>
        <TitleBar.Prefix>
          <Button onClick={() => navigate('/')} variant="default">← Dashboard</Button>
        </TitleBar.Prefix>
        <TitleBar.Title>Settings</TitleBar.Title>
        <TitleBar.Subtitle>Configure data center boundaries and middleware detection</TitleBar.Subtitle>
        <TitleBar.Suffix>
          <Flex gap={8}>
            <Button onClick={handleReset} variant="default" disabled={saving || loadingSettings}>Reset to Defaults</Button>
            <Button onClick={handleSave} variant="emphasized" disabled={saving || loadingSettings}>
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </Flex>
        </TitleBar.Suffix>
      </TitleBar>
      <Page.Main>
        <Flex flexDirection="column" gap={16} padding={32} style={{ maxWidth: 1000 }}>
          {loadingSettings && (
            <Flex justifyContent="center" alignItems="center" padding={32}>
              <ProgressCircle />
            </Flex>
          )}
          {/* Internal IP Ranges */}
          <Flex flexDirection="column" gap={12} padding={16} style={{ 
            background: 'var(--dt-colors-background-surface-default)', 
            border: '1px solid var(--dt-colors-border-neutral-default)',
            borderRadius: '3px' 
          }}>
            <Flex alignItems="center" gap={8}>
              <SettingIcon />
              <Heading level={3} style={{ fontSize: '16px', fontWeight: 600 }}>Internal IP Ranges</Heading>
            </Flex>
            <Text style={{ color: 'var(--dt-colors-text-neutral-subdued)', fontSize: '14px' }}>
              Define IP ranges that should be considered internal (e.g., 10.0.0.0/8)
            </Text>
            <Flex flexDirection="column" gap={12}>
              <Flex gap={8} flexWrap="wrap">
                {editedSettings.internalIpRanges.map(ip => (
                  <div key={ip} style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: 8, 
                    padding: '6px 12px', 
                    background: 'var(--dt-colors-background-surface-subtle)', 
                    border: '1px solid var(--dt-colors-border-neutral-default)', 
                    borderRadius: '3px',
                    fontSize: '14px',
                    fontFamily: 'var(--dt-font-family-code)'
                  }}>
                    <Text>{ip}</Text>
                    <button onClick={() => removeIpRange(ip)} style={{ 
                      background: 'none', 
                      border: 'none', 
                      cursor: 'pointer', 
                      fontSize: '16px',
                      color: 'var(--dt-colors-text-neutral-default)',
                      padding: 0,
                      lineHeight: 1
                    }}>×</button>
                  </div>
                ))}
              </Flex>
              <Flex gap={8}>
                <input
                  type="text"
                  value={newIpRange}
                  onChange={(e) => setNewIpRange(e.target.value)}
                  placeholder="10.0.0.0/8"
                  style={{ 
                    flex: 1, 
                    padding: '8px 12px', 
                    borderRadius: '3px', 
                    border: '1px solid var(--dt-colors-border-neutral-default)',
                    background: 'var(--dt-colors-background-input-default)',
                    color: 'var(--dt-colors-text-neutral-default)',
                    fontSize: '14px',
                    fontFamily: 'var(--dt-font-family-default)'
                  }}
                />
                <Button onClick={addIpRange} variant="emphasized">Add</Button>
              </Flex>
            </Flex>
          </Flex>

          {/* Internal Domains */}
          <Flex flexDirection="column" gap={12} padding={16} style={{ 
            background: 'var(--dt-colors-background-surface-default)', 
            border: '1px solid var(--dt-colors-border-neutral-default)',
            borderRadius: '3px' 
          }}>
            <Flex alignItems="center" gap={8}>
              <NetworkIcon />
              <Heading level={3} style={{ fontSize: '16px', fontWeight: 600 }}>Internal Domain Patterns</Heading>
            </Flex>
            <Text style={{ color: 'var(--dt-colors-text-neutral-subdued)', fontSize: '14px' }}>
              Define domain patterns for internal services (use * for wildcards)
            </Text>
            <Flex flexDirection="column" gap={12}>
              <Flex gap={8} flexWrap="wrap">
                {editedSettings.internalDomains.map(domain => (
                  <div key={domain} style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: 8, 
                    padding: '6px 12px', 
                    background: 'var(--dt-colors-background-surface-subtle)', 
                    border: '1px solid var(--dt-colors-border-neutral-default)', 
                    borderRadius: '3px',
                    fontSize: '14px',
                    fontFamily: 'var(--dt-font-family-code)'
                  }}>
                    <Text>{domain}</Text>
                    <button onClick={() => removeDomain(domain)} style={{ 
                      background: 'none', 
                      border: 'none', 
                      cursor: 'pointer', 
                      fontSize: '16px',
                      color: 'var(--dt-colors-text-neutral-default)',
                      padding: 0,
                      lineHeight: 1
                    }}>×</button>
                  </div>
                ))}
              </Flex>
              <Flex gap={8}>
                <input
                  type="text"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  placeholder="*.internal.company.com"
                  style={{ 
                    flex: 1, 
                    padding: '8px 12px', 
                    borderRadius: '3px', 
                    border: '1px solid var(--dt-colors-border-neutral-default)',
                    background: 'var(--dt-colors-background-input-default)',
                    color: 'var(--dt-colors-text-neutral-default)',
                    fontSize: '14px',
                    fontFamily: 'var(--dt-font-family-default)'
                  }}
                />
                <Button onClick={addDomain} variant="emphasized">Add</Button>
              </Flex>
            </Flex>
          </Flex>

          {/* Middleware Patterns */}
          <Flex flexDirection="column" gap={12} padding={16} style={{ 
            background: 'var(--dt-colors-background-surface-default)', 
            border: '1px solid var(--dt-colors-border-neutral-default)',
            borderRadius: '3px' 
          }}>
            <Flex alignItems="center" gap={8}>
              <ComponentIcon />
              <Heading level={3} style={{ fontSize: '16px', fontWeight: 600 }}>Middleware Components</Heading>
            </Flex>
            <Text style={{ color: 'var(--dt-colors-text-neutral-subdued)', fontSize: '14px' }}>
              Register middleware components by service name pattern
            </Text>
            <Flex flexDirection="column" gap={12}>
              {editedSettings.middlewarePatterns.map(mw => (
                <Flex key={mw.id} justifyContent="space-between" alignItems="center" padding={12} style={{
                  background: 'var(--dt-colors-background-surface-subtle)',
                  borderRadius: '3px'
                }}>
                  <Flex flexDirection="column" gap={4}>
                    <Text style={{ fontWeight: 600, fontSize: '14px' }}>{mw.name}</Text>
                    <Text style={{ color: 'var(--dt-colors-text-neutral-subdued)', fontSize: '12px', fontFamily: 'var(--dt-font-family-code)' }}>
                      Pattern: {mw.serviceNamePattern} • Type: {mw.type}
                    </Text>
                  </Flex>
                  <Button onClick={() => removeMiddleware(mw.id)} variant="default">
                    Remove
                  </Button>
                </Flex>
              ))}
              <Flex gap={8} flexDirection="column">
                <Flex gap={8}>
                  <input
                    type="text"
                    value={newMiddlewareName}
                    onChange={(e) => setNewMiddlewareName(e.target.value)}
                    placeholder="Middleware name"
                    style={{ 
                      flex: 1, 
                      padding: '8px 12px', 
                      borderRadius: '3px', 
                      border: '1px solid var(--dt-colors-border-neutral-default)',
                      background: 'var(--dt-colors-background-input-default)',
                      color: 'var(--dt-colors-text-neutral-default)',
                      fontSize: '14px',
                      fontFamily: 'var(--dt-font-family-default)'
                    }}
                  />
                <input
                  type="text"
                  value={newMiddlewarePattern}
                  onChange={(e) => setNewMiddlewarePattern(e.target.value)}
                  placeholder="*pattern*"
                  style={{ 
                    flex: 1, 
                    padding: '8px 12px', 
                    borderRadius: '3px', 
                    border: '1px solid var(--dt-colors-border-neutral-default)',
                    background: 'var(--dt-colors-background-input-default)',
                    color: 'var(--dt-colors-text-neutral-default)',
                    fontSize: '14px',
                    fontFamily: 'var(--dt-font-family-default)'
                  }}
                />
                <Button onClick={addMiddleware} variant="emphasized">Add</Button>
              </Flex>
            </Flex>
          </Flex>

          {/* Actions */}
          <Flex gap={16} justifyContent="flex-end">
            <Button onClick={handleReset} disabled={saving || loadingSettings}>
              Reset to Defaults
            </Button>
            <Button onClick={handleSave} variant="emphasized" disabled={saving || loadingSettings}>
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </Flex>
          </Flex>
        </Flex>
      </Page.Main>
    </Page>
  );
}
