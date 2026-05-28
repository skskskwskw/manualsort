<template>
    <header>
        <RouterLink to="/">ManualSort</RouterLink>
        <nav>
            <ul>
                <li><RouterLink to="/sort">Get Sorting</RouterLink></li>
                <li><RouterLink to="/api">API</RouterLink></li>
            </ul>
        </nav>
    </header>
</template>


<style lang="css" scoped>

header {
    background-color: rgb(104, 8, 27);
    color: #fff;
    display: flex;
    justify-content: space-between;
    padding: 5px 20px;
    height: 40px;
    align-items: center;
    a {color: #fff;}
    ul {
        margin: 0;
        padding: 0;
        display: flex;
        list-style: none;
        gap: 10px;
    }
}


</style>