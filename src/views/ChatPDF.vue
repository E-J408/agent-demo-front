<template>
    <div class="chatpdf-container">
        <el-container>
        <el-aside width="280px" class="history-panel">
            Aside
        </el-aside>
        <el-main class="main-panel">
            <el-container>
                <el-header class="main-header">
                    <h1>ChatPDF</h1>
                    <el-icon>
                        <ArrowLeft />
                    </el-icon>
                </el-header>
                <el-main class="main-content">
                    Main1
                </el-main>
                <el-footer class="main-footer">
                    Footer
                </el-footer>
            </el-container>
        </el-main>
        </el-container>
    </div>
</template>

<script>

</script>

<style scoped>
.chatpdf-container {
    height: 80vh;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}
.history-panel {
    border-right: 1px solid var(--el-border-color-light);
    background-color: #f7ca59;
    border-radius: 8px;
    height: 80vh;
}
.main-panel {
    padding: 0;
    background-color: #ffffff;
    border-radius: 8px;
    height: 80vh;
}

.main-header {
    background-color: #ffffff;
    border-radius: 8px;
    height: 10vh;
}
.main-header h1 {
    font-size: 24px;
    font-weight: bold;
    color: var(--el-color-primary);
    text-align: right;
    margin-top: 5px;
    margin-right: 10px;
}
.main-content {
    background-color: #ffffff;
    border-radius: 8px;
    height: 60vh;
}
.main-footer {
    background-color: #ffffff;
    border-radius: 8px;
    height: 10vh;
}
</style>
