import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import {
  Calculator,
  ChevronDown,
  ChevronUp,
  Download,
  Copy,
  Loader2,
  CheckCircle,
  XCircle,
  AlertCircle,
  DollarSign,
  Users,
  Database,
  Zap,
  Brain,
  ArrowRight
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Agent ID from PRD
const AGENT_ID = "695fa04e5e0239738a835e63"

// TypeScript interfaces matching the response schema
interface Architecture {
  type: string
  agentCount: number
  description: string
  reasoning: string
}

interface Components {
  agents: number
  sessions: number
  knowledgeBases: number
  tools: string[]
  raiEnabled: boolean
  memoryEnabled: boolean
}

interface TokenEstimate {
  inputTokensPerQuery: number
  outputTokensPerQuery: number
}

interface Costs {
  agentCost: number
  sessionCost: number
  knowledgeBaseCost: number
  toolCost: number
  raiCost: number
  memoryCost: number
  totalMonthly: number
}

interface AgentResult {
  architecture: Architecture
  components: Components
  tokenEstimate: TokenEstimate
  costs: Costs
}

export default function Home() {
  // Form state
  const [problemStatement, setProblemStatement] = useState('')
  const [sessionsPerMonth, setSessionsPerMonth] = useState(1000)
  const [queriesPerSession, setQueriesPerSession] = useState(5)
  const [knowledgeBaseSize, setKnowledgeBaseSize] = useState('medium')
  const [selectedModel, setSelectedModel] = useState('gpt-5-mini')

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [response, setResponse] = useState<NormalizedAgentResponse | null>(null)
  const [usageParamsOpen, setUsageParamsOpen] = useState(false)
  const [architectureOpen, setArchitectureOpen] = useState(true)

  // Character count
  const charCount = problemStatement.length
  const minChars = 20
  const isValid = charCount >= minChars

  const handleCalculate = async () => {
    if (!isValid) {
      setError(`Please enter at least ${minChars} characters`)
      return
    }

    setLoading(true)
    setError(null)
    setResponse(null)

    try {
      // Construct message with usage parameters
      const message = `${problemStatement}

Usage Parameters:
- Sessions per Month: ${sessionsPerMonth}
- Queries per Session: ${queriesPerSession}
- Knowledge Base Size: ${knowledgeBaseSize}
- Model: ${selectedModel}`

      const result = await callAIAgent(message, AGENT_ID)

      if (result.success) {
        setResponse(result.response)
      } else {
        setError(result.error || 'Failed to calculate estimate')
      }
    } catch (e) {
      setError('Network error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleExportPDF = () => {
    // In a real implementation, this would generate a PDF
    console.log('Export PDF functionality')
    alert('PDF export would be implemented here')
  }

  const handleCopyJSON = () => {
    if (response?.result) {
      navigator.clipboard.writeText(JSON.stringify(response.result, null, 2))
      alert('JSON copied to clipboard!')
    }
  }

  const handleLoadExample = () => {
    setProblemStatement('Build a sales assistant that answers from product docs and sends follow-up emails')
    setSessionsPerMonth(1500)
    setQueriesPerSession(8)
    setKnowledgeBaseSize('large')
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  const agentResult = response?.result as AgentResult | undefined

  return (
    <div className="min-h-screen bg-[#1a1f36] text-white">
      {/* Header */}
      <header className="border-b border-gray-700 bg-[#1a1f36]">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <Calculator className="h-8 w-8 text-[#4f7cff]" />
            <div>
              <h1 className="text-2xl font-bold text-white">Lyzr Credit Calculator</h1>
              <p className="text-sm text-gray-400">AI Architecture & Cost Estimation</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Input Panel - Left Side (40%) */}
          <div className="lg:col-span-2 space-y-4">
            {/* Problem Statement Card */}
            <Card className="bg-white text-gray-900">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-[#4f7cff]" />
                  Problem Statement
                </CardTitle>
                <CardDescription>
                  Describe your application idea or use case
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Textarea
                    value={problemStatement}
                    onChange={(e) => setProblemStatement(e.target.value)}
                    placeholder="Describe your app idea... e.g., 'Customer support chatbot with knowledge base for 500 daily queries'"
                    rows={6}
                    className={cn(
                      "resize-none",
                      !isValid && charCount > 0 && "border-red-500"
                    )}
                  />
                  <div className="flex items-center justify-between text-sm">
                    <span className={cn(
                      "text-gray-500",
                      !isValid && charCount > 0 && "text-red-500"
                    )}>
                      {charCount} / {minChars} characters minimum
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleLoadExample}
                      className="text-[#4f7cff] hover:text-[#4f7cff]"
                    >
                      Load Example
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Usage Parameters Card */}
            <Card className="bg-white text-gray-900">
              <Collapsible open={usageParamsOpen} onOpenChange={setUsageParamsOpen}>
                <CardHeader>
                  <CollapsibleTrigger className="w-full">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-[#4f7cff]" />
                        <CardTitle>Usage Parameters</CardTitle>
                      </div>
                      {usageParamsOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </div>
                  </CollapsibleTrigger>
                  <CardDescription>Configure your expected usage patterns</CardDescription>
                </CardHeader>
                <CollapsibleContent>
                  <CardContent className="space-y-6 pt-2">
                    {/* Sessions per Month */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="sessions">Sessions per Month</Label>
                        <Badge variant="secondary" className="font-mono">
                          {sessionsPerMonth.toLocaleString()}
                        </Badge>
                      </div>
                      <Slider
                        id="sessions"
                        min={100}
                        max={10000}
                        step={100}
                        value={[sessionsPerMonth]}
                        onValueChange={(value) => setSessionsPerMonth(value[0])}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>100</span>
                        <span>10,000</span>
                      </div>
                    </div>

                    {/* Queries per Session */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="queries">Queries per Session</Label>
                        <Badge variant="secondary" className="font-mono">
                          {queriesPerSession}
                        </Badge>
                      </div>
                      <Slider
                        id="queries"
                        min={1}
                        max={50}
                        step={1}
                        value={[queriesPerSession]}
                        onValueChange={(value) => setQueriesPerSession(value[0])}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>1</span>
                        <span>50</span>
                      </div>
                    </div>

                    {/* Knowledge Base Size */}
                    <div className="space-y-2">
                      <Label htmlFor="kb-size">Knowledge Base Size</Label>
                      <Select value={knowledgeBaseSize} onValueChange={setKnowledgeBaseSize}>
                        <SelectTrigger id="kb-size">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="small">Small (Up to 100 documents)</SelectItem>
                          <SelectItem value="medium">Medium (100-1,000 documents)</SelectItem>
                          <SelectItem value="large">Large (1,000+ documents)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>

            {/* Model Selection Card */}
            <Card className="bg-white text-gray-900">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-[#4f7cff]" />
                  Model Selection
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-5">GPT 5 (Most Capable)</SelectItem>
                    <SelectItem value="gpt-5-mini">GPT 5 Mini (Balanced)</SelectItem>
                    <SelectItem value="gpt-5-nano">GPT 5 Nano (Cost Effective)</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Calculate Button */}
            <Button
              onClick={handleCalculate}
              disabled={!isValid || loading}
              className="w-full bg-[#4f7cff] hover:bg-[#3d63cc] text-white h-12 text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  <Calculator className="h-5 w-5 mr-2" />
                  Calculate Estimate
                </>
              )}
            </Button>

            {/* Error Display */}
            {error && (
              <Card className="bg-red-50 border-red-200">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3 text-red-700">
                    <XCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Error</p>
                      <p className="text-sm">{error}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Results Panel - Right Side (60%) */}
          <div className="lg:col-span-3 space-y-4">
            {loading ? (
              // Loading Skeleton
              <div className="space-y-4">
                <Card className="bg-white">
                  <CardHeader>
                    <Skeleton className="h-6 w-48" />
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-32 w-full" />
                  </CardContent>
                </Card>
                <Card className="bg-white">
                  <CardHeader>
                    <Skeleton className="h-6 w-36" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-48 w-full" />
                  </CardContent>
                </Card>
              </div>
            ) : response && agentResult ? (
              // Results Display
              <>
                {/* Architecture Recommendation Card */}
                <Card className="bg-white text-gray-900">
                  <Collapsible open={architectureOpen} onOpenChange={setArchitectureOpen}>
                    <CardHeader>
                      <CollapsibleTrigger className="w-full">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                            <CardTitle>Architecture Recommendation</CardTitle>
                          </div>
                          {architectureOpen ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </div>
                      </CollapsibleTrigger>
                      <CardDescription>
                        Recommended agent structure for your use case
                      </CardDescription>
                    </CardHeader>
                    <CollapsibleContent>
                      <CardContent className="space-y-4 pt-2">
                        {/* Architecture Type Badge */}
                        <div className="flex items-center gap-2">
                          <Badge variant="default" className="bg-[#4f7cff] text-white text-sm px-3 py-1">
                            {agentResult.architecture.type === 'single' && 'Single Agent'}
                            {agentResult.architecture.type === 'manager-subagent' && 'Manager + Sub-agents'}
                            {agentResult.architecture.type === 'multiple' && 'Multiple Agents'}
                          </Badge>
                          <Badge variant="outline" className="text-sm">
                            <Users className="h-3 w-3 mr-1" />
                            {agentResult.architecture.agentCount} Agent{agentResult.architecture.agentCount > 1 ? 's' : ''}
                          </Badge>
                        </div>

                        {/* Visual Flow Diagram */}
                        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                          <div className="flex flex-col items-center gap-4">
                            {agentResult.architecture.type === 'single' ? (
                              <div className="flex items-center gap-3">
                                <div className="bg-[#4f7cff] text-white px-6 py-3 rounded-lg font-medium">
                                  Main Agent
                                </div>
                              </div>
                            ) : agentResult.architecture.type === 'manager-subagent' ? (
                              <>
                                <div className="bg-[#4f7cff] text-white px-6 py-3 rounded-lg font-medium">
                                  Manager Agent
                                </div>
                                <ArrowRight className="h-5 w-5 text-gray-400 rotate-90" />
                                <div className="flex gap-3">
                                  {Array.from({ length: Math.max(agentResult.architecture.agentCount - 1, 2) }).map((_, i) => (
                                    <div key={i} className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm">
                                      Sub-agent {i + 1}
                                    </div>
                                  ))}
                                </div>
                              </>
                            ) : (
                              <div className="flex gap-3 flex-wrap justify-center">
                                {Array.from({ length: agentResult.architecture.agentCount }).map((_, i) => (
                                  <div key={i} className="bg-[#4f7cff] text-white px-4 py-2 rounded-lg text-sm">
                                    Agent {i + 1}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                          <h4 className="font-medium text-gray-900">Description</h4>
                          <p className="text-sm text-gray-700 leading-relaxed">
                            {agentResult.architecture.description}
                          </p>
                        </div>

                        {/* Reasoning */}
                        <div className="space-y-2">
                          <h4 className="font-medium text-gray-900">Reasoning</h4>
                          <p className="text-sm text-gray-600 leading-relaxed">
                            {agentResult.architecture.reasoning}
                          </p>
                        </div>
                      </CardContent>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>

                {/* Components Breakdown Table */}
                <Card className="bg-white text-gray-900">
                  <CardHeader>
                    <CardTitle>Components Breakdown</CardTitle>
                    <CardDescription>Detailed resource allocation</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Component</TableHead>
                          <TableHead className="text-right">Quantity</TableHead>
                          <TableHead className="text-right">Monthly Cost</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Agents</TableCell>
                          <TableCell className="text-right">{agentResult.components.agents}</TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(agentResult.costs.agentCost)}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Sessions</TableCell>
                          <TableCell className="text-right">{agentResult.components.sessions.toLocaleString()}</TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(agentResult.costs.sessionCost)}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Knowledge Bases</TableCell>
                          <TableCell className="text-right">{agentResult.components.knowledgeBases}</TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(agentResult.costs.knowledgeBaseCost)}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">
                            Tools
                            {agentResult.components.tools.length > 0 && (
                              <div className="flex gap-1 mt-1 flex-wrap">
                                {agentResult.components.tools.map((tool, i) => (
                                  <Badge key={i} variant="outline" className="text-xs">
                                    {tool}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-right">{agentResult.components.tools.length}</TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(agentResult.costs.toolCost)}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">
                            RAI (Responsible AI)
                            <Badge variant={agentResult.components.raiEnabled ? "default" : "secondary"} className="ml-2 text-xs">
                              {agentResult.components.raiEnabled ? 'Enabled' : 'Disabled'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">-</TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(agentResult.costs.raiCost)}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">
                            Memory
                            <Badge variant={agentResult.components.memoryEnabled ? "default" : "secondary"} className="ml-2 text-xs">
                              {agentResult.components.memoryEnabled ? 'Enabled' : 'Disabled'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">-</TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(agentResult.costs.memoryCost)}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                {/* Token Usage Card */}
                <Card className="bg-white text-gray-900">
                  <CardHeader>
                    <CardTitle>Token Usage Estimate</CardTitle>
                    <CardDescription>
                      Based on {selectedModel.toUpperCase()} pricing
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-gray-600">Input Tokens per Query</Label>
                        <p className="text-2xl font-bold text-gray-900">
                          {agentResult.tokenEstimate.inputTokensPerQuery.toLocaleString()}
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-600">Output Tokens per Query</Label>
                        <p className="text-2xl font-bold text-gray-900">
                          {agentResult.tokenEstimate.outputTokensPerQuery.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Cost Summary Card */}
                <Card className="bg-gradient-to-br from-[#4f7cff] to-[#3d63cc] text-white">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="h-6 w-6" />
                      Cost Summary
                    </CardTitle>
                    <CardDescription className="text-blue-100">
                      Estimated monthly costs
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Cost Items */}
                    <div className="space-y-2 text-sm">
                      {agentResult.costs.agentCost > 0 && (
                        <div className="flex justify-between">
                          <span className="text-blue-100">Agent Costs</span>
                          <span className="font-mono">{formatCurrency(agentResult.costs.agentCost)}</span>
                        </div>
                      )}
                      {agentResult.costs.sessionCost > 0 && (
                        <div className="flex justify-between">
                          <span className="text-blue-100">Session Costs</span>
                          <span className="font-mono">{formatCurrency(agentResult.costs.sessionCost)}</span>
                        </div>
                      )}
                      {agentResult.costs.knowledgeBaseCost > 0 && (
                        <div className="flex justify-between">
                          <span className="text-blue-100">Knowledge Base Costs</span>
                          <span className="font-mono">{formatCurrency(agentResult.costs.knowledgeBaseCost)}</span>
                        </div>
                      )}
                      {agentResult.costs.toolCost > 0 && (
                        <div className="flex justify-between">
                          <span className="text-blue-100">Tool Costs</span>
                          <span className="font-mono">{formatCurrency(agentResult.costs.toolCost)}</span>
                        </div>
                      )}
                      {agentResult.costs.raiCost > 0 && (
                        <div className="flex justify-between">
                          <span className="text-blue-100">RAI Costs</span>
                          <span className="font-mono">{formatCurrency(agentResult.costs.raiCost)}</span>
                        </div>
                      )}
                      {agentResult.costs.memoryCost > 0 && (
                        <div className="flex justify-between">
                          <span className="text-blue-100">Memory Costs</span>
                          <span className="font-mono">{formatCurrency(agentResult.costs.memoryCost)}</span>
                        </div>
                      )}
                    </div>

                    <Separator className="bg-blue-300" />

                    {/* Total */}
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-medium">Total Monthly Estimate</span>
                      <span className="text-3xl font-bold font-mono">
                        {formatCurrency(agentResult.costs.totalMonthly)}
                      </span>
                    </div>
                  </CardContent>
                  <CardFooter className="flex gap-2">
                    <Button
                      onClick={handleExportPDF}
                      variant="secondary"
                      className="flex-1 bg-white text-[#4f7cff] hover:bg-gray-100"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download PDF
                    </Button>
                    <Button
                      onClick={handleCopyJSON}
                      variant="secondary"
                      className="flex-1 bg-white text-[#4f7cff] hover:bg-gray-100"
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy JSON
                    </Button>
                  </CardFooter>
                </Card>
              </>
            ) : (
              // Empty State
              <Card className="bg-white text-gray-900">
                <CardContent className="py-16">
                  <div className="text-center space-y-4">
                    <AlertCircle className="h-16 w-16 text-gray-300 mx-auto" />
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">No Results Yet</h3>
                      <p className="text-gray-600 mt-2">
                        Enter your problem statement and click "Calculate Estimate" to see the results
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
